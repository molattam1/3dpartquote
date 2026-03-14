import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmation, sendCardInvoice, sendAdminOrderNotification } from "@/lib/email";
import { computeDiscountAmount } from "@/lib/discounts";
import { getAppSettings } from "@/lib/app-settings";
import type { OrderStatus } from "@prisma/client";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PRINTING",
  "QUALITY_CHECK",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const orderItemSchema = z.object({
  fileId: z.string().optional(),
  fileName: z.string().min(1),
  material: z.string().min(1),
  color: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  infill: z.number().int().min(0).max(100).optional(),
  layerHeight: z.number().positive().optional(),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  paymentMethod: z.enum(["CASH", "VODAFONE_CASH", "INSTAPAY", "PAYSKY"]),
  deliveryMethod: z.enum(["BOSTA", "EXPRESS"]).optional().default("BOSTA"),
  deliveryFee: z.number().min(0).optional().default(0),
  codFee: z.number().min(0).optional().default(0),
  paymentRef: z.string().optional(),
  shippingName: z.string().min(1, "Name is required"),
  shippingPhone: z.string().min(1, "Phone is required"),
  shippingAddress: z.string().min(1, "Address is required"),
  notes: z.string().nullable().optional(),
  promoCode: z.string().optional().nullable(),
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

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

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
    } = validation.data;

    // Calculate items subtotal
    const itemsTotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    // Resolve discount
    const [userRecord, nonCancelledCount, settings] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { isStudent: true },
      }),
      prisma.order.count({
        where: { userId: session.user.id, status: { not: "CANCELLED" } },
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
        ? await prisma.promoCodeUsage.findFirst({
            where: { promoCodeId: promo.id, userId: session.user.id },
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
        userId: session.user.id,
        status: "PENDING",
        totalAmount,
        currency: "EGP",
        paymentMethod,
        paymentStatus: (paymentMethod === "PAYSKY" || (paymentRef && (paymentMethod === "VODAFONE_CASH" || paymentMethod === "INSTAPAY"))) ? "PAID" : "PENDING",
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
            fileId: item.fileId || null,
            fileName: item.fileName,
            material: item.material,
            color: item.color,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
            infill: item.infill ?? 20,
            layerHeight: item.layerHeight ?? 0.2,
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
          data: { promoCodeId: promoRecord.id, userId: session.user.id, orderId: order.id },
        }),
        prisma.promoCode.update({
          where: { id: promoRecord.id },
          data: { usedCount: { increment: 1 } },
        }),
      ]);
    }

    // Send confirmation/invoice email to customer (non-blocking)
    // VODAFONE_CASH and INSTAPAY also go through PaySky when paymentRef is present
    const isPayskyPayment = paymentMethod === "PAYSKY" || (!!paymentRef && (paymentMethod === "VODAFONE_CASH" || paymentMethod === "INSTAPAY"));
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
            name: item.fileName,
            material: item.material,
            color: item.color,
            infill: item.infill ?? 20,
            layerHeight: item.layerHeight ?? 0.2,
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
            name: item.fileName,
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

    // Send admin notification after a short delay to avoid hitting Resend's 2 req/sec limit
    setTimeout(() => sendAdminOrderNotification({
      orderNumber: order.orderNumber,
      customerName: order.user.name || "Customer",
      customerEmail: order.user.email,
      customerPhone: shippingPhone,
      shippingAddress,
      paymentMethod,
      items: order.items.map((item) => ({
        name: item.fileName,
        material: item.material,
        color: item.color,
        quantity: item.quantity,
        price: item.totalPrice,
        infill: item.infill ?? undefined,
        layerHeight: item.layerHeight ?? undefined,
      })),
      totalAmount: order.totalAmount,
      currency: order.currency,
      notes: notes ?? undefined,
      createdAt: order.createdAt.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    }).catch((err) => console.error("Failed to send admin notification:", err)), 1500);

    return NextResponse.json(
      {
        message: "Order created successfully",
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          status: order.status,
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
