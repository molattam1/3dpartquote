"use client";

import * as React from "react";
import { Link } from "@/lib/i18n/navigation";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonBaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
};

type ButtonAsButton = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: never;
  };

type ButtonAsLink = ButtonBaseProps &
  Omit<React.ComponentProps<typeof Link>, keyof ButtonBaseProps> & {
    href: string;
  };

type ButtonProps = ButtonAsButton | ButtonAsLink;

const getVariantClasses = (variant: ButtonVariant) => {
  switch (variant) {
    case "primary":
      // Solid white · black text · crisp hover invert
      return [
        "bg-white text-[#080808]",
        "border border-white",
        "hover:bg-[#E8E8E8] hover:border-[#E8E8E8]",
        "active:scale-[0.98]",
        "font-medium tracking-[0.04em]",
      ].join(" ");

    case "secondary":
      // Transparent · thin white border · hover fill
      return [
        "bg-transparent text-[#EFEFEF]",
        "border border-[#2A2A2A]",
        "hover:border-[#484848] hover:bg-[#151515]",
        "active:scale-[0.98]",
        "font-medium tracking-[0.04em]",
      ].join(" ");

    case "ghost":
      // Borderless · muted text · subtle hover
      return [
        "bg-transparent text-[#909090]",
        "border border-transparent",
        "hover:text-[#EFEFEF] hover:bg-[#0E0E0E]",
        "active:scale-[0.98]",
        "font-medium",
      ].join(" ");

    case "danger":
      // Functional red — kept minimal and monochrome-compatible
      return [
        "bg-transparent text-[#CC4444]",
        "border border-[#2A1515]",
        "hover:border-[#CC4444] hover:bg-[#100808]",
        "active:scale-[0.98]",
        "font-medium tracking-[0.02em]",
      ].join(" ");

    default:
      return "bg-white text-[#080808] border border-white hover:bg-[#E8E8E8]";
  }
};

const getSizeClasses = (size: ButtonSize) => {
  switch (size) {
    case "sm":
      return "px-3.5 py-1.5 text-xs rounded-[3px]";
    case "md":
      return "px-5 py-2.5 text-sm rounded-[4px]";
    case "lg":
      return "px-7 py-3 text-sm rounded-[4px]";
    default:
      return "px-5 py-2.5 text-sm rounded-[4px]";
  }
};

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  ...props
}: ButtonProps) => {
  const isDisabled = isLoading || ("disabled" in props && props.disabled);

  const classes = [
    "inline-flex items-center justify-center",
    getVariantClasses(variant),
    getSizeClasses(size),
    "transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
    isDisabled ? "opacity-40 cursor-not-allowed pointer-events-none" : "cursor-pointer",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = isLoading ? (
    <span className="flex items-center justify-center gap-2">
      <span className="h-3.5 w-3.5 border border-current border-t-transparent rounded-full animate-spin" />
      <span className="tracking-[0.04em] text-xs uppercase">Loading</span>
    </span>
  ) : (
    children
  );

  if ("href" in props && props.href) {
    const { href, ...linkProps } = props;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;
  return (
    <button className={classes} disabled={isDisabled} {...buttonProps}>
      {content}
    </button>
  );
};
