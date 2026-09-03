import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmation, sendCardInvoice, sendAdminOrderNotification } from "@/lib/email";
import { computeDiscountAmount } from "@/lib/discounts";
import { getAppSettings } from "@/lib/app-settings";
import { sendMetaEvent, readMetaCookies, buildFbcFromClickId } from "@/lib/tracking/meta-capi";
import { sendTikTokEvent, readTtpCookie } from "@/lib/tracking/tiktok-events";
import { parseAttributionCookie } from "@/lib/tracking/attribution";
import { randomUUID } from "crypto";
import type { OrderStatus } from "@prisma/client";
import { pickLocalized } from "@/lib/i18n/localized";
import { signOrderToken } from "@/lib/order-token";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
];

const localizedStringSchema = z.object({
  en: z.string().nullish(),
  ar: z.string().nullish(),
});

const localizedRequired = localizedStringSchema.refine(
  (v) => (v.en && v.en.trim().length > 0) || (v.ar && v.ar.trim().length > 0),
  { message: "Provide at least one locale (en or ar)" }
);

const orderItemSchema = z.object({
  catalogModelId: z.string().optional(),
  productName: localizedRequired,
  variantLabel: localizedStringSchema.optional().nullable(),
  imageUrl: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  paymentMethod: z.enum(["CASH", "PAYSKY", "EWALLET", "APPLE_PAY"]),
  deliveryMethod: z.enum(["BOSTA"]).optional().default("BOSTA"),
  deliveryFee: z.number().min(0).optional().default(0),
  codFee: z.number().min(0).optional().default(0),
  paymentRef: z.string().optional(),
  shippingName: z.string().min(1, "Name is required"),
  shippingPhone: z.string().min(1, "Phone is required"),
  shippingAddress: z.string().min(1, "Address is required"),
  notes: z.string().nullable().optional(),
  promoCode: z.string().optional().nullable(),
  // Guest checkout: when there's no session, the client posts an email so we
  // can attach the order to a passive user record.
  guestEmail: z.string().email().optional(),
});

// Generate unique order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TCN-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    const body = await request.json();

    const validation = createOrderSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const {
      items,
      paymentMethod,
      deliveryMethod,
      deliveryFee,
      codFee,
      paymentRef,
      shippingName,
      shippingPhone,
      shippingAddress,
      notes,
      promoCode,
      guestEmail,
    } = validation.data;

    // Resolve the buyer. Logged-in users use their session. Guests must supply
    // an email; we passively create (or reuse) a user record so the order has
    // a stable foreign key and the customer can later sign up under the same
    // email to see their order history.
    let userId: string;
    if (session?.user?.id) {
      userId = session.user.id;
    } else {
      if (!guestEmail) {
        return NextResponse.json(
          { error: "Email is required for guest checkout" },
          { status: 400 }
        );
      }
      const normalisedEmail = guestEmail.toLowerCase().trim();
      const existing = await prisma.user.findUnique({
        where: { email: normalisedEmail },
        select: { id: true },
      });
      if (existing) {
        userId = existing.id;
      } else {
        const created = await prisma.user.create({
          data: {
            email: normalisedEmail,
            name: shippingName,
            phone: shippingPhone,
          },
          select: { id: true },
        });
        userId = created.id;
      }
    }

    // Calculate items subtotal
    const itemsTotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    // Resolve discount
    const [userRecord, nonCancelledCount, settings] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { isStudent: true, email: true },
      }),
      prisma.order.count({
        where: { userId },
      }),
      getAppSettings(),
    ]);

    const autoDiscountAmount = userRecord?.isStudent
      ? computeDiscountAmount("PERCENTAGE", settings.student_discount_percent, itemsTotal)
      : nonCancelledCount === 0
        ? computeDiscountAmount("PERCENTAGE", settings.first_time_discount_percent, itemsTotal)
        : 0;
    const autoDiscountType = userRecord?.isStudent
      ? "STUDENT"
      : nonCancelledCount === 0
        ? "FIRST_TIME"
        : null;

    let promoDiscountAmount = 0;
    let promoDiscountType: string | null = null;
    let promoRecord: { id: string; code: string } | null = null;

    if (promoCode) {
      const promo = await prisma.promoCode.findUnique({
        where: { code: promoCode.toUpperCase() },
      });
      const alreadyUsed = promo
        ? await prisma.order.findFirst({
            where: { userId, discountCode: promo.code },
            select: { id: true },
          })
        : null;

      if (
        promo &&
        promo.isActive &&
        !(promo.expiresAt && promo.expiresAt < new Date()) &&
        !(promo.maxUses != null && promo.usedCount >= promo.maxUses) &&
        !(promo.minOrderAmount != null && itemsTotal < promo.minOrderAmount) &&
        !alreadyUsed
      ) {
        promoDiscountAmount = computeDiscountAmount(promo.type, promo.value, itemsTotal);
        promoDiscountType = "PROMO";
        promoRecord = { id: promo.id, code: promo.code };
      }
    }

    const discountAmount = Math.max(autoDiscountAmount, promoDiscountAmount);
    const discountType =
      discountAmount === 0
        ? null
        : promoDiscountAmount >= autoDiscountAmount
          ? promoDiscountType
          : autoDiscountType;
    const appliedPromoCode =
      promoDiscountAmount >= autoDiscountAmount && promoRecord
        ? promoRecord.code
        : null;
    const usePromo = appliedPromoCode !== null && promoRecord !== null;

    const totalAmount = itemsTotal - discountAmount + deliveryFee + codFee;

    // Create order with items in a transaction
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        // PaymentStatus stays PENDING for all methods until verified:
        //   COD → confirmed by phone or Bosta pickup
        //   PaySky/etc. → confirmed by /api/paysky/callback
        // OrderStatus stays CONFIRMED to slot into the existing
        // CONFIRMED → SHIPPED → DELIVERED admin workflow.
        status: "CONFIRMED",
        totalAmount,
        currency: "EGP",
        paymentMethod,
        paymentStatus: "PENDING",
        paymentRef: paymentRef || null,
        deliveryMethod,
        deliveryFee,
        discountAmount,
        discountType: discountType ?? undefined,
        discountCode: appliedPromoCode ?? undefined,
        shippingName,
        shippingPhone,
        shippingAddress,
        notes,
        items: {
          create: items.map((item) => ({
            catalogModelId: item.catalogModelId || null,
            productName: { en: item.productName.en ?? "", ar: item.productName.ar ?? "" },
            variantLabel: item.variantLabel
              ? { en: item.variantLabel.en ?? "", ar: item.variantLabel.ar ?? "" }
              : undefined,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
          })),
        },
      },
      include: {
        items: true,
        user: {
          select: { email: true, name: true },
        },
      },
    });

    // Record promo code usage and increment usedCount
    if (usePromo && promoRecord) {
      await Promise.all([
        prisma.promoCodeUsage.create({
          data: { promoCodeId: promoRecord.id, userId, orderId: order.id },
        }),
        prisma.promoCode.update({
          where: { id: promoRecord.id },
          data: { usedCount: { increment: 1 } },
        }),
      ]);
    }

    // Send confirmation/invoice email to customer (non-blocking)
    const isPayskyPayment = paymentMethod === "PAYSKY" || paymentMethod === "EWALLET" || paymentMethod === "APPLE_PAY";
    const emailPromise = isPayskyPayment
      ? sendCardInvoice(order.user.email, {
          customerName: order.user.name || "Customer",
          customerEmail: order.user.email,
          customerPhone: shippingPhone,
          orderNumber: order.orderNumber,
          orderDate: order.createdAt.toLocaleString("en-US", {
            dateStyle: "long",
            timeStyle: "short",
          }),
          shippingAddress,
          paymentRef: paymentRef || order.orderNumber,
          items: order.items.map((item) => ({
            name: pickLocalized(item.productName as never, "en"),
            variantLabel: pickLocalized(item.variantLabel as never, "en") || undefined,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          })),
          subtotal: order.items.reduce((sum, item) => sum + item.totalPrice, 0),
          deliveryFee,
          totalAmount: order.totalAmount,
          currency: order.currency,
        })
      : sendOrderConfirmation(order.user.email, {
          customerName: order.user.name || "Customer",
          orderNumber: order.orderNumber,
          items: order.items.map((item) => ({
            name: pickLocalized(item.productName as never, "en"),
            quantity: item.quantity,
            price: item.totalPrice,
          })),
          totalAmount: order.totalAmount,
          currency: order.currency,
        });

    emailPromise
      .then((result) => {
        if (!result.success) {
          console.error(`[email] Failed to send order email for ${order.orderNumber}:`, result.error);
        }
      })
      .catch((err) => console.error(`[email] Exception sending order email for ${order.orderNumber}:`, err));

    // Defer the admin notification to after() so it runs after the response
    // is flushed but before the serverless function shuts down. A small delay
    // keeps us under Resend's 2 req/sec limit when the customer email above
    // is still in flight.
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        await sendAdminOrderNotification({
          orderNumber: order.orderNumber,
          customerName: order.user.name || "Customer",
          customerEmail: order.user.email,
          customerPhone: shippingPhone,
          shippingAddress,
          paymentMethod,
          items: order.items.map((item) => ({
            name: pickLocalized(item.productName as never, "en"),
            variantLabel: pickLocalized(item.variantLabel as never, "en") || undefined,
            quantity: item.quantity,
            price: item.totalPrice,
          })),
          totalAmount: order.totalAmount,
          currency: order.currency,
          notes: notes ?? undefined,
          createdAt: order.createdAt.toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        });
      } catch (err) {
        console.error("Failed to send admin notification:", err);
      }
    });

    // ── Server-side conversion tracking (Meta CAPI + TikTok Events API) ──
    // Fired with a shared eventId so client-side pixel events dedupe.
    const purchaseEventId = randomUUID();
    const cookieHeader = request.headers.get("cookie");
    const attribution = parseAttributionCookie(cookieHeader);
    const { fbp, fbc } = readMetaCookies(cookieHeader);
    const ttp = readTtpCookie(cookieHeader);
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined;
    const userAgent = request.headers.get("user-agent") || undefined;
    const nameParts = (order.user.name || shippingName).trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || undefined;

    const contentIds = order.items.map((i) => i.catalogModelId || pickLocalized(i.productName as never, "en"));
    const contents = order.items.map((i, idx) => ({
      id: contentIds[idx],
      quantity: i.quantity,
      item_price: i.unitPrice,
    }));

    // Fire-and-forget; never block the order response.
    void sendMetaEvent({
      eventName: "Purchase",
      eventId: purchaseEventId,
      eventSourceUrl: request.headers.get("referer") || undefined,
      userData: {
        email: order.user.email,
        phone: shippingPhone,
        firstName,
        lastName,
        city: shippingAddress.split(",")[0]?.trim(),
        country: "eg",
        externalId: order.userId,
        clientIpAddress: clientIp,
        clientUserAgent: userAgent,
        fbp: fbp,
        fbc: fbc || buildFbcFromClickId(attribution?.last?.fbclid || attribution?.first?.fbclid),
      },
      customData: {
        currency: order.currency,
        value: order.totalAmount,
        contentIds,
        contentType: "product",
        contents,
        numItems: order.items.reduce((s, i) => s + i.quantity, 0),
        orderId: order.orderNumber,
      },
    }).catch((err) => console.error("[meta-capi] purchase error:", err));

    void sendTikTokEvent({
      eventName: "CompletePayment",
      eventId: purchaseEventId,
      url: request.headers.get("referer") || undefined,
      user: {
        email: order.user.email,
        phone: shippingPhone,
        externalId: order.userId,
        ip: clientIp,
        userAgent,
        ttp,
        ttclid: attribution?.last?.ttclid || attribution?.first?.ttclid,
      },
      properties: {
        currency: order.currency,
        value: order.totalAmount,
        contents: order.items.map((i, idx) => ({
          content_id: contentIds[idx],
          content_name: pickLocalized(i.productName as never, "en"),
          price: i.unitPrice,
          quantity: i.quantity,
        })),
        orderId: order.orderNumber,
      },
    }).catch((err) => console.error("[tiktok-events] purchase error:", err));

    return NextResponse.json(
      {
        message: "Order created successfully",
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          status: order.status,
          // Stateless access token so guest buyers can view the order-success
          // page without an authenticated session.
          accessToken: signOrderToken(order.id),
        },
        tracking: {
          purchaseEventId,
          value: order.totalAmount,
          currency: order.currency,
          items: order.items.map((i, idx) => ({
            item_id: contentIds[idx],
            item_name: pickLocalized(i.productName as never, "en"),
            price: i.unitPrice,
            quantity: i.quantity,
            item_variant: pickLocalized(i.variantLabel as never, "en") || undefined,
          })),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const validStatus = status && VALID_ORDER_STATUSES.includes(status as OrderStatus)
      ? (status as OrderStatus)
      : undefined;

    const orders = await prisma.order.findMany({
      where: {
        userId: session.user.id,
        ...(validStatus && { status: validStatus }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
