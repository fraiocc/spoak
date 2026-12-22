"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface ToggleProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  className?: string;
}

export function Toggle({ label, hint, checked, onChange, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-center justify-between gap-4 rounded-[20px] bg-white/[0.04] px-4 py-3.5 text-left transition-colors hover:bg-white/[0.07] cursor-pointer",
        className
      )}
    >
      <div className="space-y-0.5 min-w-0">
        <span className="block text-[15px] font-medium text-[var(--label)]">{label}</span>
        {hint && (
          <span className="block text-[13px] text-[var(--label-secondary)]">{hint}</span>
        )}
      </div>

      <span
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200",
          checked ? "bg-[#f5f5f7]" : "bg-white/15"
        )}
      >
        <motion.span
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
          className={cn(
            "inline-block h-5 w-5 rounded-full shadow-sm",
            checked ? "bg-black" : "bg-white"
          )}
        />
      </span>
    </button>
  );
}
