import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getOrderStatusVariant } from "@/lib/order-status";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { AdminOrderStatusUpdate } from "@/components/admin/AdminOrderStatusUpdate";
import { AdminOrderActions } from "@/components/admin/AdminOrderActions";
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
        className="inline-flex items-center gap-2 text-[#909090] hover:text-[#EFEFEF] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </LocaleLink>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">{order.orderNumber}</h1>
          <p className="text-[#909090]">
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
                  <p className="text-sm text-[#4A4A4A]">Total Amount</p>
                  <p className="text-2xl font-bold text-[#EFEFEF]">
                    {order.totalAmount.toFixed(2)} {order.currency}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">Items</p>
                  <p className="text-2xl font-bold text-[#EFEFEF]">
                    {order.items.length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">Payment Method</p>
                  <p className="text-lg font-medium text-[#EFEFEF]">
                    {order.paymentMethod.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">Payment Status</p>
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
                  className="p-4 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-[#EFEFEF]">
                        {item.fileName}
                      </h3>
                      <p className="text-sm text-[#909090]">
                        {item.material} | {item.color}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">
                        {item.infill}% infill | {item.layerHeight}mm layer
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-lg font-bold text-[#EFEFEF]">
                        {item.totalPrice.toFixed(2)} {order.currency}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Box className="w-4 h-4 text-[#909090]" />
                      <div>
                        <p className="text-xs text-[#4A4A4A]">Unit Price</p>
                        <p className="text-sm text-[#EFEFEF]">
                          {item.unitPrice.toFixed(2)} {order.currency}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#909090]" />
                      <div>
                        <p className="text-xs text-[#4A4A4A]">Quantity</p>
                        <p className="text-sm text-[#EFEFEF]">{item.quantity}</p>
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
                <p className="text-[#909090]">{order.notes}</p>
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

          {/* Admin Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Admin Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <AdminOrderActions
                orderId={order.id}
                initialNotes={order.adminNotes ?? null}
                paymentStatus={order.paymentStatus}
                paymentMethod={order.paymentMethod}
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
                <User className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">Name</p>
                  <p className="text-[#EFEFEF]">{order.user.name || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">Email</p>
                  <p className="text-[#EFEFEF]">{order.user.email}</p>
                </div>
              </div>
              {order.user.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                  <div>
                    <p className="text-sm text-[#4A4A4A]">Phone</p>
                    <p className="text-[#EFEFEF]">{order.user.phone}</p>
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
                <User className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">Name</p>
                  <p className="text-[#EFEFEF]">{order.shippingName || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">Phone</p>
                  <p className="text-[#EFEFEF]">{order.shippingPhone || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">Address</p>
                  <p className="text-[#EFEFEF]">{order.shippingAddress || "N/A"}</p>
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
                <span className="text-[#4A4A4A]">Method</span>
                <span className="text-[#EFEFEF]">
                  {order.paymentMethod.replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">Status</span>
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
                  <span className="text-[#4A4A4A]">Reference</span>
                  <span className="text-[#EFEFEF] font-mono">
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
