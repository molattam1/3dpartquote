"use client";

import * as React from "react";

interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
}

export const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(
  ({ label, description, className = "", id, checked, ...props }, ref) => {
    const generatedId = React.useId();
    const toggleId = id || generatedId;

    return (
      <div className={`flex items-center justify-between ${className}`}>
        <div className="flex-1">
          {label && (
            <label
              htmlFor={toggleId}
              className="block text-sm font-medium text-zinc-300 cursor-pointer"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-sm text-zinc-500">{description}</p>
          )}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => {
            const input = document.getElementById(toggleId) as HTMLInputElement;
            if (input) {
              input.click();
            }
          }}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full
            transition-colors duration-200 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 focus:ring-offset-zinc-900
            ${checked ? "bg-blue-600" : "bg-white/20"}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white shadow-lg
              transition-transform duration-200 ease-in-out
              ${checked ? "translate-x-6" : "translate-x-1"}
            `}
          />
        </button>
        <input
          ref={ref}
          id={toggleId}
          type="checkbox"
          checked={checked}
          className="sr-only"
          {...props}
        />
      </div>
    );
  }
);

Toggle.displayName = "Toggle";
