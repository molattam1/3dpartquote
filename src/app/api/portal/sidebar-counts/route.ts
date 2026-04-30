import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const ordersCount = await prisma.order.count({
      where: {
        userId,
        status: { in: ["PENDING", "CONFIRMED", "SHIPPED"] },
      },
    });

    return NextResponse.json({ counts: { quotes: 0, files: 0, orders: ordersCount } });
  } catch {
    return NextResponse.json({ counts: { quotes: 0, files: 0, orders: 0 } });
  }
}
