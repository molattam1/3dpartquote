import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const CANCELLATION_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find the order
    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check ownership
    if (order.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Check if order is already cancelled
    if (order.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Order is already cancelled" },
        { status: 400 }
      );
    }

    // Check if order can still be cancelled (within 10 minutes)
    const timeSinceCreation = Date.now() - order.createdAt.getTime();
    if (timeSinceCreation > CANCELLATION_WINDOW_MS) {
      return NextResponse.json(
        {
          error:
            "Cancellation window has expired. Orders can only be cancelled within 10 minutes of placement.",
        },
        { status: 400 }
      );
    }

    // Check if order is in a cancellable state
    if (!["PENDING", "CONFIRMED"].includes(order.status)) {
      return NextResponse.json(
        {
          error: `Cannot cancel order with status: ${order.status}. Order is already being processed.`,
        },
        { status: 400 }
      );
    }

    // Cancel the order
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: "CANCELLED",
        paymentStatus: order.paymentStatus === "PAID" ? "REFUNDED" : "FAILED",
      },
    });

    return NextResponse.json({
      message: "Order cancelled successfully",
      order: {
        id: updatedOrder.id,
        orderNumber: updatedOrder.orderNumber,
        status: updatedOrder.status,
      },
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return NextResponse.json(
      { error: "Failed to cancel order" },
      { status: 500 }
    );
  }
}
