import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Force dynamic rendering to always fetch fresh data
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return {
    title: `Order #${id.slice(0, 8).toUpperCase()}`,
    description: "View your order details.",
    robots: { index: false, follow: false },
  };
}
import {
  Box,
  Layers,
  ArrowLeft,
  CheckCircle,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderStatusTimeline } from "@/components/portal/OrderStatusTimeline";
import { PurchaseTracker } from "@/components/portal/PurchaseTracker";
import { pickLocalized } from "@/lib/i18n/localized";

interface OrderDetailPageProps {
  params: Promise<{ id: string; locale: string }>;
  searchParams: Promise<{ success?: string }>;
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: OrderDetailPageProps) {
  const { id, locale } = await params;
  const { success } = await searchParams;
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.orderDetail");

  if (!session?.user?.id) {
    return null;
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });

  if (!order || order.userId !== session.user.id) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const paymentStatusT = await getTranslations("portal.orderDetail.paymentStatuses");

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <LocaleLink
        href="/portal/orders"
        className="group inline-flex items-center gap-2 text-[#9A9A9A] hover:text-white transition-colors text-sm"
      >
        <span className="grid place-items-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/40 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
        </span>
        <span className="relative">
          {t("backToOrders")}
          <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-current scale-x-0 origin-start group-hover:scale-x-100 transition-transform duration-300" />
        </span>
      </LocaleLink>

      {/* Fire Purchase pixel exactly once per orderId after the navigation
          lands. Server-side CAPI/Events already fired with the same eventId. */}
      {success === "true" && <PurchaseTracker orderId={order.id} />}

      {/* Success Banner */}
      {success === "true" && (
        <div className="p-5 rounded-[4px] bg-[#0E0E0E] border border-[#404040] flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-[#151515] border border-[#2A2A2A] flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6 text-[#EFEFEF]" />
          </div>
          <div>
            <p className="text-[#EFEFEF] font-semibold text-lg">
              {t("successTitle")}
            </p>
            <p className="text-sm text-[#909090] mt-0.5">
              {t("successDescription")}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <p className="eyebrow mb-3">{t("orderEyebrow")}</p>
          <h1 className="font-display font-extrabold leading-[0.95] tracking-[-0.04em] text-[clamp(1.75rem,4vw,3rem)] text-[#EFEFEF] num-tabular">
            {order.orderNumber}
          </h1>
          <p className="text-[#909090] mt-3">
            {t("placedOn", { date: formatDate(order.createdAt) })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Order Status Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>{t("orderProgress")}</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderStatusTimeline currentStatus={order.status} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>{t("orderSummary")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("totalAmount")}</p>
                  <p className="text-2xl font-bold text-[#EFEFEF]">
                    {order.totalAmount.toFixed(2)} {order.currency}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("items")}</p>
                  <p className="text-2xl font-bold text-[#EFEFEF]">
                    {order.items.length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("payment")}</p>
                  <p className="text-lg font-medium text-[#EFEFEF]">
                    {t(`paymentMethods.${order.paymentMethod}`)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("paymentStatus")}</p>
                  <Badge
                    variant={
                      order.paymentStatus === "PAID"
                        ? "success"
                        : order.paymentStatus === "FAILED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {paymentStatusT(order.paymentStatus)}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>{t("items")}</CardTitle>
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
                        {pickLocalized(item.productName as never, locale)}
                      </h3>
                      {item.variantLabel && pickLocalized(item.variantLabel as never, locale) && (
                        <p className="text-sm text-[#909090]">
                          {pickLocalized(item.variantLabel as never, locale)}
                        </p>
                      )}
                    </div>
                    <div className="text-end">
                      <p className="text-lg font-bold text-[#EFEFEF]">
                        {item.totalPrice.toFixed(2)} {order.currency}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">
                        {t("qty")}: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Box className="w-4 h-4 text-[#909090]" />
                      <div>
                        <p className="text-xs text-[#4A4A4A]">{t("unitPrice")}</p>
                        <p className="text-sm text-[#EFEFEF]">
                          {item.unitPrice.toFixed(2)} {order.currency}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#909090]" />
                      <div>
                        <p className="text-xs text-[#4A4A4A]">{t("quantity")}</p>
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
                <CardTitle>{t("orderNotes")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[#909090]">{order.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Shipping & Payment Info */}
        <div className="space-y-6">
          {/* Shipping Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                {t("shippingDetails")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("name")}</p>
                  <p className="text-[#EFEFEF]">{order.shippingName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("phone")}</p>
                  <p className="text-[#EFEFEF]">{order.shippingPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#4A4A4A] mt-0.5" />
                <div>
                  <p className="text-sm text-[#4A4A4A]">{t("address")}</p>
                  <p className="text-[#EFEFEF]">{order.shippingAddress}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                {t("paymentInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">{t("method")}</span>
                <span className="text-[#EFEFEF]">
                  {t(`paymentMethods.${order.paymentMethod}`)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">{t("status")}</span>
                <Badge
                  variant={
                    order.paymentStatus === "PAID"
                      ? "success"
                      : order.paymentStatus === "FAILED"
                        ? "danger"
                        : "warning"
                  }
                >
                  {paymentStatusT(order.paymentStatus)}
                </Badge>
              </div>
              {order.paymentRef && (
                <div className="flex justify-between">
                  <span className="text-[#4A4A4A]">{t("reference")}</span>
                  <span className="text-[#EFEFEF] font-mono">{order.paymentRef}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
