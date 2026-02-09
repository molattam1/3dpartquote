"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge, getOrderStatusVariant } from "@/components/ui/badge";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  itemCount?: number;
}

interface OrdersTableProps {
  orders: Order[];
  showViewAll?: boolean;
}

export function OrdersTable({ orders, showViewAll = false }: OrdersTableProps) {
  const locale = useLocale();
  const t = useTranslations("portal.orders");

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-zinc-500">
        {t("noOrders")}
      </div>
    );
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("orderNumber")}</TableHead>
            <TableHead>{t("date")}</TableHead>
            <TableHead>{t("status")}</TableHead>
            <TableHead>{t("items")}</TableHead>
            <TableHead className="text-end">{t("total")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <LocaleLink
                  href={`/portal/orders/${order.id}`}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {order.orderNumber}
                </LocaleLink>
              </TableCell>
              <TableCell>{formatDate(order.createdAt)}</TableCell>
              <TableCell>
                <Badge variant={getOrderStatusVariant(order.status)}>
                  {formatStatus(order.status)}
                </Badge>
              </TableCell>
              <TableCell>{order.itemCount || "-"}</TableCell>
              <TableCell className="text-end font-medium">
                {formatAmount(order.totalAmount, order.currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {showViewAll && orders.length > 0 && (
        <div className="mt-4 text-center">
          <LocaleLink
            href="/portal/orders"
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {t("viewAll")}
          </LocaleLink>
        </div>
      )}
    </div>
  );
}
