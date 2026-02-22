"use client";

import * as React from "react";

interface SelectOption {
  value: string;
  label: string;
  available?: boolean;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, error, helperText, options, className = "", id, ...props },
    ref,
  ) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-[#909090] mb-1.5"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`
            w-full px-4 py-2.5 rounded-[4px]
            bg-[#0E0E0E]
            border border-[#2A2A2A]
            text-[#EFEFEF]
            focus:outline-none focus:border-[#404040]
            transition-colors duration-150
            disabled:opacity-40 disabled:cursor-not-allowed
            ${error ? "border-[#CC4444] focus:border-[#CC4444]" : ""}
            ${className}
          `}
          {...props}
        >
          {options.map((option) => {
            const isAvailable = option.available !== false;
            return (
              <option
                key={option.value}
                value={option.value}
                disabled={!isAvailable}
                className={`bg-[#0E0E0E] ${!isAvailable ? "text-[#4A4A4A]" : ""}`}
              >
                {option.label}
                {!isAvailable ? " (Unavailable)" : ""}
              </option>
            );
          })}
        </select>
        {error && <p className="mt-1.5 text-sm text-[#CC4444]">{error}</p>}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-[#4A4A4A]">{helperText}</p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
