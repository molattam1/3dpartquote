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
      // Bright border = positive completion
      return "bg-[#0E0E0E] text-[#EFEFEF] border-[#404040]";
    case "warning":
      // Muted = caution / in-progress
      return "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A]";
    case "danger":
      // Dim red tint = destructive / error
      return "bg-[#100808] text-[#CC4444] border-[#2A1515]";
    case "info":
      // Neutral info
      return "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A]";
    default:
      return "bg-[#0E0E0E] text-[#4A4A4A] border-[#1E1E1E]";
  }
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", className = "", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={`
          inline-flex items-center px-2.5 py-0.5 rounded-[3px]
          text-xs font-medium border tracking-[0.04em]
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
