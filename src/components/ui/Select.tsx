"use client";

import { useState, useRef, useEffect, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IconChevronDown, IconCheck } from "@/components/ui/Icons";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export default function Select({ value, onChange, options, disabled, placeholder, className = "" }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div ref={ref} className={`relative ${className}`} id={id}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 rounded-[1.5rem] border px-4 py-3 text-sm text-left transition-all duration-300 shadow-inner hover:shadow-[0_0_20px_rgba(111,81,218,0.15)] ${
          open
            ? "border-primary/50 bg-primary/10 text-white"
            : "border-glass-border glass-panel hover:border-primary/40 hover:bg-white/10"
        } disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        <span className={selected ? "text-white" : "text-zinc-600"}>
          {selected ? selected.label : (placeholder ?? "Select...")}
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <IconChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="absolute z-50 mt-2 w-full rounded-[1.5rem] border border-glass-border glass-panel-heavy p-2 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl overflow-hidden"
          >
            <ul className="max-h-56 overflow-y-auto scrollbar-thin space-y-1 pr-1">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-left transition-all duration-200 ${
                        isSelected
                          ? "text-primary bg-primary/15 shadow-inner"
                          : "text-zinc-300 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <IconCheck className="h-3.5 w-3.5 text-primary" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
