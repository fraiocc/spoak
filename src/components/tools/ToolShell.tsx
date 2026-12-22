"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import type { ToolDef } from "@/lib/tools";
import { ToolIcon } from "@/components/ui/ToolIcon";

interface ToolShellProps {
  toolKey: ToolDef["key"];
  action?: ReactNode;
  children: ReactNode;
}

export function ToolShell({ toolKey, action, children }: ToolShellProps) {
  const { t } = useTranslation();

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 pb-10 pt-4 sm:px-8 sm:pt-10 lg:px-10 2xl:px-14 space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4 min-w-0">
          <span className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-[18px] sm:rounded-[20px] bg-[var(--surface)] text-[var(--label)]">
            <ToolIcon toolKey={toolKey} className="h-7 w-7 sm:h-8 sm:w-8" />
          </span>
          <div className="min-w-0 space-y-1">
            <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--label)] truncate">
              {t(`tools.${toolKey}.name`)}
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[var(--label-secondary)]">
              {t(`tools.${toolKey}.description`)}
            </p>
          </div>
        </div>

        {action && (
          <div className="shrink-0 [&>*]:w-full sm:[&>*]:w-auto">{action}</div>
        )}
      </motion.header>

      {children}
    </div>
  );
}
