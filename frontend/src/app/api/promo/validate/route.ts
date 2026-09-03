import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeDiscountAmount } from "@/lib/discounts";

const validateSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().positive(),
});

export async function POST(request: NextRequest) {
  // Guests can validate promos too. The per-user "already used" check is
  // skipped for guests; the final enforcement happens in /api/orders once we
  // know the passive user record.
  const session = await getServerSession(authOptions);

  const body = await request.json();
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, errorCode: "INVALID_REQUEST" }, { status: 400 });
  }

  const { code, subtotal } = parsed.data;

  const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });

  if (!promo || !promo.isActive) {
    return NextResponse.json({ valid: false, errorCode: "PROMO_INVALID" });
  }
  if (promo.expiresAt && promo.expiresAt < new Date()) {
    return NextResponse.json({ valid: false, errorCode: "PROMO_EXPIRED" });
  }
  if (promo.maxUses != null && promo.usedCount >= promo.maxUses) {
    return NextResponse.json({ valid: false, errorCode: "PROMO_LIMIT_REACHED" });
  }
  if (promo.minOrderAmount != null && subtotal < promo.minOrderAmount) {
    return NextResponse.json({
      valid: false,
      errorCode: "PROMO_MIN_ORDER",
      minOrderAmount: promo.minOrderAmount,
    });
  }

  if (session?.user?.id) {
    // Reject if this user already has an order using this promo code.
    const priorOrder = await prisma.order.findFirst({
      where: { userId: session.user.id, discountCode: promo.code },
      select: { id: true },
    });
    if (priorOrder) {
      return NextResponse.json({ valid: false, errorCode: "PROMO_ALREADY_USED_BY_ACCOUNT" });
    }
  }

  const discountAmount = computeDiscountAmount(promo.type, promo.value, subtotal);

  return NextResponse.json({
    valid: true,
    code: promo.code,
    type: promo.type,
    value: promo.value,
    discountAmount,
  });
}
