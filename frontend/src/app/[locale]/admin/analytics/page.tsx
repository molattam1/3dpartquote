import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Analytics - Admin - TheCyberNav" };

interface PageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

function parseDate(s: string | undefined, fallback: Date): Date {
  if (!s) return fallback;
  const d = new Date(s);
  return isNaN(d.getTime()) ? fallback : d;
}

export default async function AdminAnalyticsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const now = new Date();
  const defaultFrom = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const from = parseDate(sp.from, defaultFrom);
  const to = parseDate(sp.to, now);
  to.setHours(23, 59, 59, 999);

  const [
    revenueByProductRaw,
    ordersInRange,
    deliveredOrders,
    allPaidOrders,
    repeatCustomersRaw,
    ordersByDayRaw,
  ] = await Promise.all([
    // Revenue by product
    prisma.orderItem.groupBy({
      by: ["productName"],
      where: { order: { paymentStatus: "PAID", createdAt: { gte: from, lte: to } } },
      _sum: { totalPrice: true },
      _count: { id: true },
      orderBy: { _sum: { totalPrice: "desc" } },
    }),

    // Orders in range
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: from, lte: to } },
      select: { totalAmount: true, createdAt: true, user: { select: { addressCity: true } } },
    }),

    // Delivered orders for fulfillment time
    prisma.order.findMany({
      where: { status: "DELIVERED", createdAt: { gte: from, lte: to } },
      select: { createdAt: true, updatedAt: true },
    }),

    // All-time paid orders for repeat customer calc
    prisma.order.groupBy({
      by: ["userId"],
      where: { paymentStatus: "PAID" },
      _count: { _all: true },
    }),

    // Users with >1 paid order
    prisma.order.groupBy({
      by: ["userId"],
      where: { paymentStatus: "PAID" },
      _count: { _all: true },
      having: { userId: { _count: { gt: 1 } } },
    }),

    // Daily orders in range for chart
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: from, lte: to } },
      select: { createdAt: true, totalAmount: true },
    }),
  ]);

  // Revenue by product (productName is a localized {en, ar} JSON snapshot)
  const revenueByProduct = revenueByProductRaw.map((r) => {
    const name = r.productName as { en?: string; ar?: string } | string | null;
    const display =
      typeof name === "string"
        ? name
        : name?.en?.trim() || name?.ar?.trim() || "—";
    return {
      product: display,
      revenue: r._sum.totalPrice ?? 0,
      count: r._count.id,
    };
  });
  const maxProductRevenue = Math.max(...revenueByProduct.map((r) => r.revenue), 1);

  // Revenue by city
  const cityMap: Record<string, number> = {};
  for (const o of ordersInRange) {
    const city = o.user.addressCity || "Unknown";
    cityMap[city] = (cityMap[city] ?? 0) + o.totalAmount;
  }
  const revenueByCity = Object.entries(cityMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([city, revenue]) => ({ city, revenue }));
  const maxCityRevenue = Math.max(...revenueByCity.map((r) => r.revenue), 1);

  // Avg fulfillment time
  const fulfillmentTimes = deliveredOrders.map(
    (o) => (o.updatedAt.getTime() - o.createdAt.getTime()) / (1000 * 60 * 60 * 24)
  );
  const avgFulfillmentDays =
    fulfillmentTimes.length > 0
      ? fulfillmentTimes.reduce((a, b) => a + b, 0) / fulfillmentTimes.length
      : null;

  // Repeat customer rate
  const totalCustomers = allPaidOrders.length;
  const repeatCustomers = repeatCustomersRaw.length;
  const repeatRate = totalCustomers > 0 ? ((repeatCustomers / totalCustomers) * 100).toFixed(1) : "0";

  // Build weekly revenue chart (group by week)
  const weekMap: Record<string, number> = {};
  for (const o of ordersByDayRaw) {
    const d = new Date(o.createdAt);
    // ISO week key
    const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    weekMap[key] = (weekMap[key] ?? 0) + o.totalAmount;
  }
  const weeks = Object.entries(weekMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12);
  const maxWeekRevenue = Math.max(...weeks.map(([, v]) => v), 1);

  const totalRevenue = ordersInRange.reduce((s, o) => s + o.totalAmount, 0);
  const totalOrders = ordersInRange.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <LocaleLink href="/admin" className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </LocaleLink>
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Revenue Analytics</h1>
          <p className="text-[#909090] text-sm">Deep dive into your business performance</p>
        </div>
      </div>

      {/* Date range filter */}
      <Card>
        <CardContent className="py-3">
          <form method="GET" className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[#909090]">Date range</span>
            <input
              type="date"
              name="from"
              defaultValue={from.toISOString().slice(0, 10)}
              className="px-3 py-1.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-xs focus:outline-none focus:border-[#404040]"
            />
            <span className="text-[#4A4A4A] text-xs">→</span>
            <input
              type="date"
              name="to"
              defaultValue={to.toISOString().slice(0, 10)}
              className="px-3 py-1.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-xs focus:outline-none focus:border-[#404040]"
            />
            <button type="submit" className="px-3 py-1.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-xs font-medium hover:bg-[#E8E8E8] transition-colors">
              Apply
            </button>
            {(sp.from || sp.to) && (
              <LocaleLink href="/admin/analytics" className="px-3 py-1.5 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] text-xs hover:text-[#909090] transition-colors">
                Reset
              </LocaleLink>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Revenue (period)", value: `${totalRevenue.toFixed(0)} EGP` },
          { label: "Orders (period)", value: totalOrders },
          { label: "Avg Order Value", value: `${avgOrderValue.toFixed(0)} EGP` },
          { label: "Repeat Customer Rate", value: `${repeatRate}%` },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs text-[#909090] mb-1">{s.label}</p>
              <p className="text-xl font-bold text-[#EFEFEF]">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Fulfillment time */}
      {avgFulfillmentDays !== null && (
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="text-center px-6 border-e border-[#1E1E1E]">
              <p className="text-3xl font-bold text-[#EFEFEF]">{avgFulfillmentDays.toFixed(1)}</p>
              <p className="text-xs text-[#909090] mt-1">Avg. days to deliver</p>
            </div>
            <div>
              <p className="text-sm font-medium text-[#EFEFEF]">Average Fulfillment Time</p>
              <p className="text-xs text-[#4A4A4A] mt-0.5">From order placement to DELIVERED status · based on {deliveredOrders.length} delivered orders</p>
              <p className="text-xs text-[#4A4A4A] mt-0.5">Repeat customers: <span className="text-[#909090]">{repeatCustomers} of {totalCustomers} paid customers ({repeatRate}%) ordered more than once</span></p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly revenue chart */}
      {weeks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Weekly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1.5 h-40">
              {weeks.map(([week, rev]) => (
                <div key={week} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div
                    className="w-full bg-[#EFEFEF] rounded-t-[2px] transition-all duration-300"
                    style={{ height: `${Math.max((rev / maxWeekRevenue) * 100, 4)}%`, minHeight: "4px" }}
                  />
                  <span className="text-[9px] text-[#3A3A3A] leading-none text-center hidden lg:block">{week.slice(5)}</span>
                  <div className="absolute bottom-full mb-1 px-2 py-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-[3px] text-[10px] text-[#EFEFEF] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    w/{week.slice(5)} · {rev.toFixed(0)} EGP
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by product */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Revenue by Product</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {revenueByProduct.length === 0 ? (
              <p className="text-[#4A4A4A] text-sm text-center py-6">No data for this period</p>
            ) : (
              revenueByProduct.slice(0, 10).map((r) => (
                <div key={r.product} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#909090] font-medium truncate max-w-[60%]">{r.product}</span>
                    <span className="text-[#EFEFEF] font-mono">{r.revenue.toFixed(0)} EGP · {r.count} items</span>
                  </div>
                  <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div className="h-full bg-[#EFEFEF] rounded-full" style={{ width: `${(r.revenue / maxProductRevenue) * 100}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Revenue by city */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Revenue by City (Top 10)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {revenueByCity.length === 0 ? (
              <p className="text-[#4A4A4A] text-sm text-center py-6">No data for this period</p>
            ) : (
              revenueByCity.map((r, i) => (
                <div key={r.city} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#909090] flex items-center gap-1.5">
                      <span className="text-[#3A3A3A] font-mono w-4">{i + 1}</span>
                      {r.city}
                    </span>
                    <span className="text-[#EFEFEF] font-mono">{r.revenue.toFixed(0)} EGP</span>
                  </div>
                  <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div className="h-full bg-blue-400 rounded-full" style={{ width: `${(r.revenue / maxCityRevenue) * 100}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
