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
      return "bg-blue-600 hover:bg-blue-700 text-white shadow-lg";
    case "secondary":
      return "bg-gray-200 hover:bg-gray-300 text-gray-800 border-2 border-gray-300";
    case "ghost":
      return "bg-transparent hover:bg-gray-100 text-blue-600";
    case "danger":
      return "bg-red-600 hover:bg-red-700 text-white";
    default:
      return "bg-blue-600 hover:bg-blue-700 text-white";
  }
};

const getSizeClasses = (size: ButtonSize) => {
  switch (size) {
    case "sm":
      return "px-3 py-1.5 text-sm rounded-md";
    case "md":
      return "px-4 py-2 text-base rounded-lg";
    case "lg":
      return "px-8 py-3 text-lg rounded-lg font-semibold";
    default:
      return "px-4 py-2 text-base rounded-lg";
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
  const classes = `inline-flex items-center justify-center ${getVariantClasses(
    variant
  )} ${getSizeClasses(size)} transition-colors duration-150 ease-in-out ${
    isDisabled ? "opacity-60 cursor-not-allowed" : ""
  } ${className}`;

  const content = isLoading ? (
    <span className="flex items-center justify-center">
      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
      Loading...
    </span>
  ) : (
    children
  );

  // Render as Link if href is provided
  if ("href" in props && props.href) {
    const { href, ...linkProps } = props;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  // Render as button
  const buttonProps = props as ButtonAsButton;
  return (
    <button
      className={classes}
      disabled={isDisabled}
      {...buttonProps}
    >
      {content}
    </button>
  );
};
