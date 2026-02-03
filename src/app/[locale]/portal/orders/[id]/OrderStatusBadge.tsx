"use client";

import { Badge, getOrderStatusVariant } from "@/components/ui/badge";

interface OrderStatusBadgeProps {
  status: string;
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <Badge variant={getOrderStatusVariant(status)}>
      {formatStatus(status)}
    </Badge>
  );
}
