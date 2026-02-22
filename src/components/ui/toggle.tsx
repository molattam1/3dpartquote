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
              className="block text-sm font-medium text-[#909090] cursor-pointer"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-sm text-[#4A4A4A]">{description}</p>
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
            transition-colors duration-200 ease-[cubic-bezier(0.2,0,0,1)]
            focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#404040] focus-visible:outline-offset-2
            ${checked ? "bg-[#EFEFEF]" : "bg-[#2A2A2A]"}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full shadow-sm
              transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)]
              ${checked ? "translate-x-6 bg-[#080808]" : "translate-x-1 bg-[#909090]"}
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
