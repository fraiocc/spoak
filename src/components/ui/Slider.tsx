"use client";

import React, { forwardRef } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: React.ReactNode;
  valueDisplay?: React.ReactNode;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ value, min, max, step = 1, onChange, label, valueDisplay, className = "", disabled, ...props }, ref) => {
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

    return (
      <div className={twMerge(clsx("w-full space-y-2 select-none", className))}>
        {(label || valueDisplay) && (
          <div className="flex items-center justify-between text-xs">
            {label && <span className="font-medium text-zinc-400">{label}</span>}
            {valueDisplay !== undefined ? (
              <span className="font-mono text-zinc-200">{valueDisplay}</span>
            ) : (
              <span className="font-mono text-zinc-200">{value}</span>
            )}
          </div>
        )}

        <div className="relative flex items-center h-6 group">
          <div className="absolute inset-x-0 h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-75"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            {...props}
          />

          <div
            className="absolute w-4 h-4 bg-white rounded-full shadow-md pointer-events-none -translate-x-1/2 transition-transform group-hover:scale-110 group-active:scale-95"
            style={{ left: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = "Slider";
export default Slider;
