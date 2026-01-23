import * as React from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const getVariantClasses = (variant: ButtonVariant) => {
  switch (variant) {
    case "primary":
      return "bg-blue-600 hover:bg-blue-700 text-white shadow-lg";
    case "secondary":
      return "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300";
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
      return "px-6 py-3 text-lg rounded-xl font-bold";
    default:
      return "px-4 py-2 text-base rounded-lg";
  }
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  disabled,
  ...props
}) => {
  const classes = `${getVariantClasses(variant)} ${getSizeClasses(size)} transition duration-150 ease-in-out ${
    isLoading || disabled ? "opacity-60 cursor-not-allowed" : ""
  } ${className}`;

  return (
    <button className={classes} disabled={isLoading || disabled} {...props}>
      {isLoading ? (
        <span className="flex items-center justify-center">
          {/* Simple Spinner Placeholder */}
          <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
  );
};
