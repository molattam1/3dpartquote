"use client";

import * as React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = "", id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[#909090] mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full px-4 py-2.5 rounded-[4px]
            bg-[#0E0E0E]
            border border-[#2A2A2A]
            text-[#EFEFEF] placeholder-[#4A4A4A]
            focus:outline-none focus:border-[#404040]
            transition-colors duration-150
            disabled:opacity-40 disabled:cursor-not-allowed
            ${error ? "border-[#CC4444] focus:border-[#CC4444]" : ""}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-[#CC4444]">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-[#4A4A4A]">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
