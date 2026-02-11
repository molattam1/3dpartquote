"use client";

import { useTranslations } from "next-intl";
import { Badge, getOrderStatusVariant } from "@/components/ui/badge";

interface OrderStatusBadgeProps {
  status: string;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const t = useTranslations("portal.orders.statuses");

  return (
    <Badge variant={getOrderStatusVariant(status)}>
      {t(status)}
    </Badge>
  );
}
