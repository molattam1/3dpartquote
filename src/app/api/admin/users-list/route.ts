import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [users, spendData] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { orders: true } } },
    }),
    prisma.order.groupBy({
      by: ["userId"],
      where: { paymentStatus: "PAID" },
      _sum: { totalAmount: true },
    }),
  ]);

  const spendMap = Object.fromEntries(spendData.map((s) => [s.userId, s._sum.totalAmount ?? 0]));

  const enriched = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    company: u.company,
    preferredLocale: u.preferredLocale,
    isStudent: u.isStudent,
    studentVerifiedAt: u.studentVerifiedAt,
    createdAt: u.createdAt,
    _count: u._count,
    totalSpend: spendMap[u.id] ?? 0,
  }));

  return NextResponse.json(enriched);
}
