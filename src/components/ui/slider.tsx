"use client";

import * as React from "react";

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
  showValue?: boolean;
  unit?: string;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ label, error, helperText, showValue = true, unit = "", className = "", id, value, ...props }, ref) => {
    const generatedId = React.useId();
    const sliderId = id || generatedId;

    return (
      <div className="w-full">
        {label && (
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor={sliderId}
              className="block text-sm font-medium text-[#909090]"
            >
              {label}
            </label>
            {showValue && (
              <span className="text-sm font-medium text-[#EFEFEF] font-mono">
                {value}{unit}
              </span>
            )}
          </div>
        )}
        <input
          ref={ref}
          id={sliderId}
          type="range"
          value={value}
          className={`
            w-full h-2 rounded-lg appearance-none cursor-pointer
            bg-[#2A2A2A]
            accent-[#EFEFEF]
            disabled:opacity-40 disabled:cursor-not-allowed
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

Slider.displayName = "Slider";
