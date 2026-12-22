"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ToolDef } from "@/lib/tools";
import { CardLink } from "@/components/ui/Card";
import { ToolIcon } from "@/components/ui/ToolIcon";

interface ToolCardProps {
  tool: ToolDef;
  size?: "md" | "lg";
  delay?: number;
  footer?: ReactNode;
  className?: string;
}

export function ToolCard({
  tool,
  size = "md",
  delay = 0,
  footer,
  className,
}: ToolCardProps) {
  const { t } = useTranslation();

  if (size === "lg") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
        whileTap={{ scale: 0.99 }}
        className={className}
      >
        <CardLink
          href={tool.href}
          className="group flex h-full flex-col justify-between gap-7 rounded-[28px] bg-[var(--surface)] hover:bg-[var(--surface-elevated)] p-6 sm:p-7"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-15 w-15 shrink-0 items-center justify-center rounded-[19px] bg-white/[0.07] text-[var(--label)] transition-transform duration-200 group-hover:scale-105">
                <ToolIcon toolKey={tool.key} className="h-7 w-7" />
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[var(--label-secondary)] transition-colors duration-200 group-hover:bg-[#f5f5f7] group-hover:text-black">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--label)]">
                {t(`tools.${tool.key}.name`)}
              </h2>
              <p className="text-[14px] leading-relaxed text-[var(--label-secondary)]">
                {t(`tools.${tool.key}.description`)}
              </p>
            </div>
          </div>

          {footer && <div>{footer}</div>}
        </CardLink>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.985 }}
      className={className}
    >
      <CardLink
        href={tool.href}
        className="group flex h-full flex-col justify-between gap-5 rounded-[24px] sm:rounded-[26px] bg-[var(--surface)] hover:bg-[var(--surface-elevated)] p-4 sm:p-6"
      >
        <div className="flex items-start justify-between">
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-[16px] sm:rounded-[18px] bg-white/[0.06] text-[var(--label)] transition-transform duration-200 group-hover:scale-105">
            <ToolIcon toolKey={tool.key} className="h-6 w-6 sm:h-7 sm:w-7" />
          </span>
          <ArrowUpRight className="h-4 w-4 text-[var(--label-tertiary)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:text-[var(--label)]" />
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-[15px] sm:text-[16px] font-semibold tracking-[-0.015em] text-[var(--label)]">
            {t(`tools.${tool.key}.name`)}
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] leading-relaxed text-[var(--label-secondary)] line-clamp-2">
            {t(`tools.${tool.key}.description`)}
          </p>
        </div>
      </CardLink>
    </motion.div>
  );
}
