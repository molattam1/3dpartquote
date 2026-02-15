import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getOrderStatusVariant } from "@/lib/order-status";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { AdminOrderStatusUpdate } from "@/components/admin/AdminOrderStatusUpdate";
import {
  ArrowLeft,
  Box,
  Layers,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  User,
  Mail,
} from "lucide-react";

import type { Prisma } from "@prisma/client";
export const dynamic = "force-dynamic";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: {
        select: { name: true, email: true, phone: true },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  type OrderWithItems = Prisma.OrderGetPayload<{
    include: {
      items: true;
      user: { select: { name: true; email: true; phone: true } };
    };
  }>;

  type OrderItem = OrderWithItems["items"][number];

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <LocaleLink
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </LocaleLink>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{order.orderNumber}</h1>
          <p className="text-zinc-400">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <Badge variant={getOrderStatusVariant(order.status)}>
          {order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-zinc-500">Total Amount</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {order.totalAmount.toFixed(2)} {order.currency}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Items</p>
                  <p className="text-2xl font-bold text-white">
                    {order.items.length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Payment Method</p>
                  <p className="text-lg font-medium text-white">
                    {order.paymentMethod.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Payment Status</p>
                  <Badge
                    variant={
                      order.paymentStatus === "PAID"
                        ? "success"
                        : order.paymentStatus === "FAILED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {order.paymentStatus}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-white/5 border border-white/10"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-white">
                        {item.fileName}
                      </h3>
                      <p className="text-sm text-zinc-400">
                        {item.material} | {item.color}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {item.infill}% infill | {item.layerHeight}mm layer
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-lg font-bold text-cyan-400">
                        {item.totalPrice.toFixed(2)} {order.currency}
                      </p>
                      <p className="text-sm text-zinc-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Box className="w-4 h-4 text-blue-400" />
                      <div>
                        <p className="text-xs text-zinc-500">Unit Price</p>
                        <p className="text-sm text-white">
                          {item.unitPrice.toFixed(2)} {order.currency}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <div>
                        <p className="text-xs text-zinc-500">Quantity</p>
                        <p className="text-sm text-white">{item.quantity}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Notes */}
          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Order Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-zinc-300">{order.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Update Status */}
          <Card>
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent>
              <AdminOrderStatusUpdate
                orderId={order.id}
                currentStatus={order.status}
              />
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-500">Name</p>
                  <p className="text-white">{order.user.name || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-500">Email</p>
                  <p className="text-white">{order.user.email}</p>
                </div>
              </div>
              {order.user.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-zinc-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-zinc-500">Phone</p>
                    <p className="text-white">{order.user.phone}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Shipping Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-500">Name</p>
                  <p className="text-white">{order.shippingName || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-500">Phone</p>
                  <p className="text-white">{order.shippingPhone || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-sm text-zinc-500">Address</p>
                  <p className="text-white">{order.shippingAddress || "N/A"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-zinc-500">Method</span>
                <span className="text-white">
                  {order.paymentMethod.replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Status</span>
                <Badge
                  variant={
                    order.paymentStatus === "PAID"
                      ? "success"
                      : order.paymentStatus === "FAILED"
                        ? "danger"
                        : "warning"
                  }
                >
                  {order.paymentStatus}
                </Badge>
              </div>
              {order.paymentRef && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Reference</span>
                  <span className="text-white font-mono">
                    {order.paymentRef}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
