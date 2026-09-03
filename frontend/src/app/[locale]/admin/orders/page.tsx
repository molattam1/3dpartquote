import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
  title: "Orders - Admin - TheCyberNav",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#EFEFEF]">All Orders</h1>
        <p className="text-[#909090]">{orders.length} total orders</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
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
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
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
                    <TableCell>
                      <div>
                        <p className="text-[#EFEFEF] text-xs">
                          {order.paymentMethod.replace("_", " ")}
                        </p>
                        <Badge
                          variant={
                            order.paymentStatus === "PAID"
                              ? "success"
                              : order.paymentStatus === "FAILED"
                                ? "danger"
                                : "warning"
                          }
                          className="mt-1"
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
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
