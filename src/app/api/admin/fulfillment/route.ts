import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("statuses") ?? "CONFIRMED,PROCESSING,PRINTING,QUALITY_CHECK";
    const statuses = statusParam.split(",").filter(Boolean) as string[];

    const orders = await prisma.order.findMany({
      where: { status: { in: statuses as never[] } },
      include: {
        items: {
          select: {
            id: true,
            fileName: true,
            material: true,
            color: true,
            quantity: true,
            infill: true,
            layerHeight: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    // Return only the fields the client needs
    const result = orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      createdAt: o.createdAt,
      totalAmount: o.totalAmount,
      currency: o.currency,
      shippingName: o.shippingName,
      shippingPhone: o.shippingPhone,
      items: o.items,
    }));

    return NextResponse.json(result);
  } catch (err) {
    console.error("[fulfillment GET]", err);
    return NextResponse.json({ error: "Failed to fetch queue" }, { status: 500 });
  }
}
