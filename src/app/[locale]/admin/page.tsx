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

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard - TheCyberNav",
};

export default async function AdminDashboardPage() {
  const [totalOrders, pendingOrders, totalUsers, totalRevenue, recentOrders] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.user.count(),
      prisma.order.aggregate({
        where: { paymentStatus: "PAID" },
        _sum: { totalAmount: true },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          user: { select: { name: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
    ]);

  const revenue = totalRevenue._sum.totalAmount || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#EFEFEF]">Admin Dashboard</h1>
        <p className="text-[#909090]">Overview of your platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Orders"
          value={totalOrders}
          icon="shopping-cart"
        />
        <StatsCard
          title="Total Revenue"
          value={`${revenue.toFixed(2)} EGP`}
          icon="dollar-sign"
        />
        <StatsCard
          title="Pending Orders"
          value={pendingOrders}
          icon="clock"
        />
        <StatsCard title="Users" value={totalUsers} icon="users" />
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <LocaleLink
            href="/admin/orders"
            className="text-sm text-[#909090] hover:text-[#EFEFEF] transition-colors"
          >
            View all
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
                      <LocaleLink
                        href={`/admin/orders/${order.id}`}
                        className="text-[#EFEFEF] hover:text-[#909090] font-medium transition-colors"
                      >
                        {order.orderNumber}
                      </LocaleLink>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-[#EFEFEF]">
                          {order.user.name || "N/A"}
                        </p>
                        <p className="text-xs text-[#4A4A4A]">
                          {order.user.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getOrderStatusVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{order._count.items}</TableCell>
                    <TableCell>
                      {order.totalAmount.toFixed(2)} {order.currency}
                    </TableCell>
                    <TableCell className="text-[#909090]">
                      {order.createdAt.toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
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
