"use client";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { TOOLS, type ToolDef } from "@/lib/tools";
import { Card } from "@/components/ui/Card";

interface ToolGridProps {
  tools?: ToolDef[];
  animate?: "view" | "mount";
  iconSize?: "sm" | "md";
}

export default function ToolGrid({ tools = TOOLS, animate = "view", iconSize = "sm" }: ToolGridProps) {
  const { t } = useTranslation();
  const iconClass = iconSize === "md" ? "h-12 w-12" : "h-10 w-10";

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool, i) => {
        const motionProps = animate === "view"
          ? {
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: 0.15 as const },
              transition: { delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
            }
          : {
              initial: { opacity: 0, y: 20 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: i * 0.03, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
            };

        return (
          <motion.div key={tool.key} {...motionProps}>
            <Card href={tool.href} className="h-full p-6 rounded-3xl bg-white/[0.025] hover:bg-white/[0.05] transition-colors">
              <div className={`mb-4 inline-flex ${iconClass} items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-400 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors`}>
                {tool.icon}
              </div>
              <h3 className={`mb-1.5 font-semibold text-white group-hover:text-indigo-300 transition-colors ${iconSize === "md" ? "text-lg" : "text-base"}`}>
                {t(`features.tools.${tool.key}.title`)}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed flex-1">
                {t(`features.tools.${tool.key}.description`)}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                <span>{t("features.openTool")}</span>
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
