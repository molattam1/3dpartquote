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
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ valid: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, error: "Invalid request" }, { status: 400 });
  }

  const { code, subtotal } = parsed.data;

  const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });

  if (!promo || !promo.isActive) {
    return NextResponse.json({ valid: false, error: "Invalid promo code" });
  }
  if (promo.expiresAt && promo.expiresAt < new Date()) {
    return NextResponse.json({ valid: false, error: "This promo code has expired" });
  }
  if (promo.maxUses != null && promo.usedCount >= promo.maxUses) {
    return NextResponse.json({ valid: false, error: "This promo code has reached its usage limit" });
  }
  if (promo.minOrderAmount != null && subtotal < promo.minOrderAmount) {
    return NextResponse.json({
      valid: false,
      error: `Minimum order amount of ${promo.minOrderAmount} EGP required`,
    });
  }

  // Check if user has already used this code
  const alreadyUsed = await prisma.promoCodeUsage.findFirst({
    where: { promoCodeId: promo.id, userId: session.user.id },
  });
  if (alreadyUsed) {
    return NextResponse.json({ valid: false, error: "You have already used this promo code" });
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
