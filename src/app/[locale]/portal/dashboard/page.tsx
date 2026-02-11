import { getServerSession } from "next-auth";
import { getTranslations, getLocale } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatsCard } from "@/components/portal/StatsCard";
import { OrdersTable } from "@/components/portal/OrdersTable";
import { QuotesTable } from "@/components/portal/QuotesTable";
import type { Order, Quote } from "@prisma/client";

export const metadata = {
  title: "Dashboard - TheCyberNav Portal",
  description: "View your orders, quotes, and files",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  const t = await getTranslations("portal.dashboard");

  if (!session?.user?.id) {
    return null;
  }

  // Fetch user stats
  const [ordersCount, quotesCount, filesCount, orders, quotes] = await Promise.all([
    prisma.order.count({ where: { userId: session.user.id } }),
    prisma.quote.count({ where: { userId: session.user.id } }),
    prisma.file.count({ where: { userId: session.user.id } }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { items: true } } },
    }),
    prisma.quote.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { items: true } } },
    }),
  ]);

  // Calculate total spent
  const totalSpent = await prisma.order.aggregate({
    where: { userId: session.user.id, status: "DELIVERED" },
    _sum: { totalAmount: true },
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-zinc-400">
          {t("welcome", { name: session.user.name || "" })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title={t("totalOrders")}
          value={ordersCount}
          icon="shopping-cart"
        />
        <StatsCard
          title={t("activeQuotes")}
          value={quotesCount}
          icon="file-text"
        />
        <StatsCard
          title={t("uploadedFiles")}
          value={filesCount}
          icon="folder-open"
        />
        <StatsCard
          title={t("totalSpent")}
          value={new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(totalSpent._sum.totalAmount || 0)}
          icon="dollar-sign"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>{t("recentOrders")}</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersTable
              orders={orders.map((order: Order & { _count: { items: number } }) => ({
                ...order,
                createdAt: order.createdAt.toISOString(),
                itemCount: order._count.items,
              }))}
              showViewAll
            />
          </CardContent>
        </Card>

        {/* Recent Quotes */}
        <Card>
          <CardHeader>
            <CardTitle>{t("recentQuotes")}</CardTitle>
          </CardHeader>
          <CardContent>
            <QuotesTable
              quotes={quotes.map((quote: Quote & { _count: { items: number } }) => ({
                ...quote,
                createdAt: quote.createdAt.toISOString(),
                validUntil: quote.validUntil.toISOString(),
                itemCount: quote._count.items,
              }))}
              showViewAll
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
