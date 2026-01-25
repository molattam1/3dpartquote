"use client";

import * as React from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: BadgeVariant;
}

const getVariantClasses = (variant: BadgeVariant) => {
  switch (variant) {
    case "success":
      return "bg-green-500/10 text-green-400 border-green-500/20";
    case "warning":
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    case "danger":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    case "info":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    default:
      return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
  }
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", className = "", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={`
          inline-flex items-center px-2.5 py-0.5 rounded-full
          text-xs font-medium border
          ${getVariantClasses(variant)}
          ${className}
        `}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

// Helper function to get badge variant from order/quote status
export function getOrderStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
    case "CONFIRMED":
      return "info";
    case "PROCESSING":
    case "PRINTING":
    case "QUALITY_CHECK":
    case "SHIPPED":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "default";
  }
}

export function getQuoteStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "ACCEPTED":
    case "CONVERTED":
      return "success";
    case "DRAFT":
    case "SENT":
      return "info";
    case "REJECTED":
    case "EXPIRED":
      return "danger";
    default:
      return "default";
  }
}
