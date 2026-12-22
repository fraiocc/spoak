"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TOOLS, TOOL_CATEGORIES, type ToolCategory } from "@/lib/tools";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { ToolCard } from "@/components/ui/ToolCard";

const FEATURED_KEYS = new Set(["serverjars", "mcping", "loganalyzer"]);

const JAR_PLATFORMS = [
  { name: "Paper", icon: "/paper.svg" },
  { name: "Folia", icon: "/folia.png" },
  { name: "Purpur", icon: "/purpur.svg" },
  { name: "Leaf", icon: "/leaf.svg" },
] as const;

export function ToolsSection() {
  const { t } = useTranslation();
  const [category, setCategory] = useState<ToolCategory | "all">("all");

  const filtered = TOOLS.filter((tool) =>
    category === "all" ? true : tool.category === category
  );

  const featuredTools =
    category === "all" ? filtered.filter((tool) => FEATURED_KEYS.has(tool.key)) : [];
  const gridTools =
    category === "all" ? filtered.filter((tool) => !FEATURED_KEYS.has(tool.key)) : filtered;

  const tabs: TabOption<ToolCategory | "all">[] = [
    { id: "all", label: t("filter.all") },
    ...TOOL_CATEGORIES.map((cat) => ({ id: cat, label: t(`categories.${cat}`) })),
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CategoryTabs
          tabs={tabs}
          value={category}
          onChange={setCategory}
          layoutId="home-category-pill"
        />
        <span className="hidden sm:inline text-[13px] text-[var(--label-tertiary)]">
          {filtered.length} · {t("meta.access")} · {t("meta.edition")}
        </span>
      </div>

      {featuredTools.length > 0 && (
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          {featuredTools.map((tool, i) => {
            const colSpan =
              tool.key === "serverjars"
                ? "lg:col-span-5"
                : tool.key === "mcping"
                  ? "lg:col-span-4"
                  : "lg:col-span-3";

            const footer =
              tool.key === "serverjars" ? (
                <div className="flex flex-wrap gap-2">
                  {JAR_PLATFORMS.map((sw) => (
                    <span
                      key={sw.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 text-[12px] font-medium text-[var(--label-secondary)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sw.icon} alt="" className="h-3.5 w-3.5 object-contain" />
                      <span>{sw.name}</span>
                    </span>
                  ))}
                </div>
              ) : tool.key === "mcping" ? (
                <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-4 py-2 text-[12px] font-mono">
                  <span className="inline-flex items-center gap-2 text-[var(--label)]">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>24 ms</span>
                  </span>
                  <span className="inline-flex items-end gap-[2.5px] h-3" aria-hidden="true">
                    <span className="w-[2.5px] h-[4px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[6px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[9px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[12px] rounded-full bg-emerald-400" />
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 font-mono text-[12px] text-[var(--label-secondary)]">
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                  <span>latest.log</span>
                </div>
              );

            return (
              <ToolCard
                key={tool.key}
                tool={tool}
                size="lg"
                delay={i * 0.04}
                className={colSpan}
                footer={footer}
              />
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
        {gridTools.map((tool, i) => (
          <ToolCard
            key={tool.key}
            tool={tool}
            size="md"
            delay={Math.min(i * 0.02, 0.16)}
          />
        ))}
      </div>
    </section>
  );
}
