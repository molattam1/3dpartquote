import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { OrdersTable } from "@/components/portal/OrdersTable";

// Force dynamic rendering to always fetch fresh data
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Orders - TheCyberNav Portal",
  description: "View your order history",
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
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-zinc-400">{t("subtitle")}</p>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("history")}</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>
    </div>
  );
}
