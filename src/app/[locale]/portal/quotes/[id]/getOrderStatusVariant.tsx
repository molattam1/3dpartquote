"use client"; // mark as client

import { Badge, getQuoteStatusVariant } from "@/components/ui/badge";

interface QuoteStatusBadgeProps {
  status: string;
}

export function QuoteStatusBadge({ status }: QuoteStatusBadgeProps) {
  return <Badge variant={getQuoteStatusVariant(status)}>{status}</Badge>;
}
