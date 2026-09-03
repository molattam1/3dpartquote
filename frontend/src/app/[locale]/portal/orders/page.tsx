import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrdersTable } from "@/components/portal/OrdersTable";
import { PortalSectionHero } from "@/components/portal/PortalSectionHero";

// Force dynamic rendering to always fetch fresh data
export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders",
  description: "View and track your orders.",
};

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.orders");

  if (!session?.user?.id) {
    return null;
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-8 sm:space-y-12 pb-12">
      <PortalSectionHero
        eyebrow={t("accountEyebrow")}
        title={t("title")}
        description={t("subtitle")}
        meta={`${orders.length} ${orders.length === 1 ? t("orderCountSingle") : t("orderCountPlural")}`}
      />

      <section className="relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#0B0B0B]">
        <div className="px-6 sm:px-8 py-5 border-b border-white/[0.06] flex items-center justify-between">
          <p className="eyebrow">{t("history")}</p>
        </div>
        <div className="p-2 sm:p-4">
          <OrdersTable
            orders={orders.map((order) => ({
              id: order.id,
              orderNumber: order.orderNumber,
              status: order.status,
              totalAmount: order.totalAmount,
              currency: order.currency,
              createdAt: order.createdAt.toISOString(),
              itemCount: order._count.items,
            }))}
          />
        </div>
      </section>
    </div>
  );
}
