"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface CategoryTabsProps<T extends string> {
  tabs: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
}

export function CategoryTabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId = "category-tab",
}: CategoryTabsProps<T>) {
  return (
    <div className="no-scrollbar max-w-full overflow-x-auto">
      <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.07] p-1">
        {tabs.map((tab) => {
          const active = value === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-200 cursor-pointer",
                active
                  ? "text-[#09090b]"
                  : "text-[var(--label-secondary)] hover:text-[var(--label)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#f5f5f7]"
                />
              )}
              {tab.icon && <span className="relative z-10 inline-flex shrink-0">{tab.icon}</span>}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
