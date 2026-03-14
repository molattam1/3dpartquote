import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatsCard } from "@/components/portal/StatsCard";
import { Badge } from "@/components/ui/badge";
import { getOrderStatusVariant } from "@/lib/order-status";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard - TheCyberNav",
};

function pct(current: number, prev: number) {
  if (prev === 0) return current > 0 ? "+100%" : "0%";
  const change = ((current - prev) / prev) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
}

function pctType(current: number, prev: number): "positive" | "negative" | "neutral" {
  if (prev === 0 && current === 0) return "neutral";
  return current >= prev ? "positive" : "negative";
}

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalOrders,
    totalUsers,
    totalRevenue,
    revenueThisMonth,
    revenueLastMonth,
    ordersThisMonth,
    ordersLastMonth,
    newUsersThisMonth,
    newUsersLastMonth,
    ordersByStatus,
    ordersByPayment,
    totalQuotes,
    convertedQuotes,
    topCustomersRaw,
    recentOrders,
    last30DaysOrders,
    pendingStudents,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { totalAmount: true } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID", createdAt: { gte: startOfThisMonth } }, _sum: { totalAmount: true } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID", createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } }, _sum: { totalAmount: true } }),
    prisma.order.count({ where: { createdAt: { gte: startOfThisMonth } } }),
    prisma.order.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.user.count({ where: { createdAt: { gte: startOfThisMonth } } }),
    prisma.user.count({ where: { createdAt: { gte: startOfLastMonth, lt: endOfLastMonth } } }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.groupBy({ by: ["paymentMethod"], _count: { _all: true } }),
    prisma.quote.count(),
    prisma.quote.count({ where: { status: "CONVERTED" } }),
    prisma.order.groupBy({
      by: ["userId"],
      where: { paymentStatus: "PAID" },
      _sum: { totalAmount: true },
      orderBy: { _sum: { totalAmount: "desc" } },
      take: 5,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { name: true, email: true } }, _count: { select: { items: true } } },
    }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, totalAmount: true },
    }),
    prisma.user.count({ where: { studentIdKey: { not: null }, isStudent: false } }),
  ]);

  // Inventory low-stock count — wrapped separately so a stale Prisma client never crashes the dashboard
  let inventoryLowStock = 0;
  try {
    inventoryLowStock = await prisma.filamentSpool.count({
      where: { isActive: true, remainingWeightG: { lte: 150 } },
    });
  } catch {
    // Table not yet available (client restart needed) — safe to ignore
  }

  // Enrich top customers with user data
  const topCustomerIds = topCustomersRaw.map((c) => c.userId);
  const topCustomerUsers = await prisma.user.findMany({
    where: { id: { in: topCustomerIds } },
    select: { id: true, name: true, email: true },
  });
  const topCustomers = topCustomersRaw.map((c) => ({
    userId: c.userId,
    total: c._sum.totalAmount ?? 0,
    user: topCustomerUsers.find((u) => u.id === c.userId),
  }));

  // Compute derived stats
  const thisMonthRevenue = revenueThisMonth._sum.totalAmount ?? 0;
  const lastMonthRevenue = revenueLastMonth._sum.totalAmount ?? 0;
  const allTimeRevenue = totalRevenue._sum.totalAmount ?? 0;
  const avgOrderValue = totalOrders > 0 ? allTimeRevenue / totalOrders : 0;
  const conversionRate = totalQuotes > 0 ? ((convertedQuotes / totalQuotes) * 100).toFixed(1) : "0";

  // Order status totals for breakdown
  const statusOrder = ["PENDING", "CONFIRMED", "PROCESSING", "PRINTING", "QUALITY_CHECK", "SHIPPED", "DELIVERED", "CANCELLED"];
  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-500",
    CONFIRMED: "bg-blue-500",
    PROCESSING: "bg-blue-400",
    PRINTING: "bg-purple-500",
    QUALITY_CHECK: "bg-indigo-400",
    SHIPPED: "bg-cyan-500",
    DELIVERED: "bg-green-500",
    CANCELLED: "bg-red-600",
  };
  const orderStatusMap = Object.fromEntries(ordersByStatus.map((s) => [s.status, s._count._all]));
  const maxStatusCount = Math.max(...Object.values(orderStatusMap), 1);

  // Payment method breakdown
  const paymentColors: Record<string, string> = {
    CASH: "bg-[#EFEFEF]",
    PAYSKY: "bg-blue-400",
    EWALLET: "bg-purple-400",
    APPLE_PAY: "bg-[#909090]",
    VODAFONE_CASH: "bg-red-400",
  };
  const paymentMap = Object.fromEntries(ordersByPayment.map((p) => [p.paymentMethod, p._count._all]));
  const totalPaymentOrders = Math.max(Object.values(paymentMap).reduce((a, b) => a + b, 0), 1);

  // Daily revenue for last 30 days — bin by day
  const dailyRevMap: Record<string, number> = {};
  for (const o of last30DaysOrders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    dailyRevMap[key] = (dailyRevMap[key] ?? 0) + o.totalAmount;
  }
  // Build last 14 days for chart
  const chartDays: { label: string; revenue: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    chartDays.push({
      label: d.toLocaleDateString("en", { weekday: "short", day: "numeric" }),
      revenue: dailyRevMap[key] ?? 0,
    });
  }
  const maxChartRev = Math.max(...chartDays.map((d) => d.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Command Center</h1>
          <p className="text-[#909090] text-sm">{now.toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <div className="flex items-center gap-2">
          {pendingStudents > 0 && (
            <LocaleLink href="/admin/student-verifications" className="flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-amber-950/30 border border-amber-800/40 text-amber-400 text-xs hover:bg-amber-950/50 transition-colors">
              <AlertTriangle className="w-3.5 h-3.5" />
              {pendingStudents} student ID{pendingStudents > 1 ? "s" : ""} pending
            </LocaleLink>
          )}
          {inventoryLowStock > 0 && (
            <LocaleLink href="/admin/inventory" className="flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-red-950/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-950/50 transition-colors">
              <AlertTriangle className="w-3.5 h-3.5" />
              {inventoryLowStock} spool{inventoryLowStock > 1 ? "s" : ""} low stock
            </LocaleLink>
          )}
        </div>
      </div>

      {/* Stats Row 1 — month-over-month */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Revenue This Month"
          value={`${thisMonthRevenue.toFixed(0)} EGP`}
          change={`${pct(thisMonthRevenue, lastMonthRevenue)} vs last month`}
          changeType={pctType(thisMonthRevenue, lastMonthRevenue)}
          icon="dollar-sign"
        />
        <StatsCard
          title="Orders This Month"
          value={ordersThisMonth}
          change={`${pct(ordersThisMonth, ordersLastMonth)} vs last month`}
          changeType={pctType(ordersThisMonth, ordersLastMonth)}
          icon="shopping-cart"
        />
        <StatsCard
          title="New Users This Month"
          value={newUsersThisMonth}
          change={`${pct(newUsersThisMonth, newUsersLastMonth)} vs last month`}
          changeType={pctType(newUsersThisMonth, newUsersLastMonth)}
          icon="users"
        />
        <StatsCard
          title="Quote Conversion"
          value={`${conversionRate}%`}
          change={`${convertedQuotes} of ${totalQuotes} quotes`}
          changeType="neutral"
          icon="trending-up"
        />
      </div>

      {/* Stats Row 2 — all-time */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="All-Time Revenue" value={`${allTimeRevenue.toFixed(0)} EGP`} icon="dollar-sign" />
        <StatsCard title="Total Orders" value={totalOrders} icon="shopping-cart" />
        <StatsCard title="Avg Order Value" value={`${avgOrderValue.toFixed(0)} EGP`} icon="trending-up" />
        <StatsCard title="Total Users" value={totalUsers} icon="users" />
      </div>

      {/* Revenue chart + Order status */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Revenue chart — 14 days */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Revenue — Last 14 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-36">
              {chartDays.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div
                    className="w-full bg-[#EFEFEF] rounded-t-[2px] transition-all duration-300 cursor-default"
                    style={{ height: `${Math.max((day.revenue / maxChartRev) * 100, day.revenue > 0 ? 4 : 0)}%`, minHeight: day.revenue > 0 ? "4px" : "0" }}
                  />
                  <span className="text-[9px] text-[#4A4A4A] leading-none text-center">{day.label}</span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-1 px-2 py-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-[3px] text-[10px] text-[#EFEFEF] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {day.revenue.toFixed(0)} EGP
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Order status breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {statusOrder.map((status) => {
              const count = orderStatusMap[status] ?? 0;
              if (count === 0) return null;
              return (
                <div key={status} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#909090]">{status.replace("_", " ")}</span>
                    <span className="text-[#EFEFEF] font-medium">{count}</span>
                  </div>
                  <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${statusColors[status] ?? "bg-[#EFEFEF]"}`}
                      style={{ width: `${(count / maxStatusCount) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Payment methods + Top customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Payment methods */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Payment Methods</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(paymentMap)
              .sort(([, a], [, b]) => b - a)
              .map(([method, count]) => (
                <div key={method} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#909090]">{method.replace("_", " ")}</span>
                    <span className="text-[#EFEFEF] font-medium">
                      {count} ({((count / totalPaymentOrders) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${paymentColors[method] ?? "bg-[#EFEFEF]"}`}
                      style={{ width: `${(count / totalPaymentOrders) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            {Object.keys(paymentMap).length === 0 && (
              <p className="text-[#4A4A4A] text-sm text-center py-4">No orders yet</p>
            )}
          </CardContent>
        </Card>

        {/* Top customers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Top Customers by Spend</CardTitle>
            <LocaleLink href="/admin/users" className="text-xs text-[#909090] hover:text-[#EFEFEF] transition-colors flex items-center gap-1">
              All users <ArrowRight className="w-3 h-3" />
            </LocaleLink>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCustomers.length === 0 ? (
              <p className="text-[#4A4A4A] text-sm text-center py-4">No paid orders yet</p>
            ) : (
              topCustomers.map((c, i) => {
                const maxTotal = topCustomers[0]?.total ?? 1;
                return (
                  <div key={c.userId} className="flex items-center gap-3">
                    <span className="w-4 text-[#4A4A4A] text-xs font-mono">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <span className="text-[#EFEFEF] font-medium truncate">{c.user?.name || c.user?.email || "Unknown"}</span>
                        <span className="text-[#909090] shrink-0 ms-2">{c.total.toFixed(0)} EGP</span>
                      </div>
                      <div className="h-1 bg-[#1A1A1A] rounded-full overflow-hidden">
                        <div className="h-full bg-[#EFEFEF] rounded-full" style={{ width: `${(c.total / maxTotal) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <LocaleLink href="/admin/orders" className="text-sm text-[#909090] hover:text-[#EFEFEF] transition-colors flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </LocaleLink>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-[#4A4A4A] text-center py-8">No orders yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <LocaleLink href={`/admin/orders/${order.id}`} className="text-[#EFEFEF] hover:text-[#909090] font-medium transition-colors">
                        {order.orderNumber}
                      </LocaleLink>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-[#EFEFEF] text-sm">{order.user.name || "N/A"}</p>
                        <p className="text-xs text-[#4A4A4A]">{order.user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getOrderStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell>{order._count.items}</TableCell>
                    <TableCell className="font-mono text-sm">{order.totalAmount.toFixed(2)} {order.currency}</TableCell>
                    <TableCell className="text-[#909090] text-sm">
                      {order.createdAt.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
