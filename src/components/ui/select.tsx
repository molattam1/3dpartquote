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
            className="block text-sm font-medium text-zinc-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`
            w-full px-4 py-2.5 rounded-lg
            bg-white/5 backdrop-blur-sm
            border border-white/10
            text-white
            focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
            transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50" : ""}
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
                className={`bg-zinc-900 ${!isAvailable ? "text-zinc-500" : ""}`}
              >
                {option.label}
                {!isAvailable ? " (Unavailable)" : ""}
              </option>
            );
          })}
        </select>
        {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-zinc-500">{helperText}</p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
