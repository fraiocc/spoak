"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { IconChevronDown } from "@/components/ui/Icons";

export interface DropdownOption<T = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export interface DropdownProps<T = string> {
  options: DropdownOption<T>[];
  value?: T;
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  align?: "left" | "right";
}

export function Dropdown<T = string>({
  options,
  value,
  onChange,
  placeholder = "Select...",
  className = "",
  disabled = false,
  align = "left",
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={twMerge(clsx("relative inline-block w-full", className))}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.07] text-zinc-200 rounded-2xl text-sm font-medium transition-all outline-none disabled:opacity-50 disabled:pointer-events-none"
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
          <span className={selectedOption ? "text-white" : "text-zinc-500"}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <IconChevronDown
          className={`h-4 w-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-white" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 4 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={twMerge(
              clsx(
                "absolute z-50 mt-1 min-w-[200px] w-full max-h-64 overflow-y-auto bg-[#141419] rounded-2xl p-1.5 shadow-2xl space-y-0.5",
                align === "right" ? "right-0" : "left-0"
              )
            )}
          >
            {options.map((option, idx) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={option.disabled}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                    isSelected
                      ? "bg-indigo-500/15 text-indigo-400 font-semibold"
                      : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                  } ${option.disabled ? "opacity-40 pointer-events-none" : ""}`}
                >
                  {option.icon && <span className="shrink-0">{option.icon}</span>}
                  <div className="flex-1 truncate">
                    <div>{option.label}</div>
                    {option.description && (
                      <div className="text-[11px] text-zinc-500">{option.description}</div>
                    )}
                  </div>
                  {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Dropdown;
