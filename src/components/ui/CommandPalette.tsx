"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TOOLS } from "@/lib/tools";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const MODAL_SPRING = { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.85 };
const ROW_SPRING = { type: "spring" as const, stiffness: 520, damping: 38 };

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function handleClose() {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return TOOLS;
    return TOOLS.filter((tool) => {
      const name = t(`tools.${tool.key}.name`).toLowerCase();
      const desc = t(`tools.${tool.key}.description`).toLowerCase();
      const cat = t(`categories.${tool.category}`).toLowerCase();
      return (
        name.includes(normalized) ||
        desc.includes(normalized) ||
        cat.includes(normalized) ||
        tool.key.includes(normalized)
      );
    });
  }, [query, t]);

  const safeIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  function selectTool(href: string) {
    handleClose();
    router.push(href);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-10 sm:px-6 sm:pt-[11vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/72 backdrop-blur-xl"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={MODAL_SPRING}
            className="ui-sidebar relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-[32px] p-3 sm:p-4 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            <div className="flex h-14 items-center gap-3.5 rounded-full bg-white/[0.08] px-5 mb-3">
              <Search className="h-5 w-5 text-[var(--label-secondary)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    handleClose();
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      results.length > 0 ? (prev + 1) % results.length : 0
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      results.length > 0
                        ? (prev - 1 + results.length) % results.length
                        : 0
                    );
                  } else if (e.key === "Enter" && results[safeIndex]) {
                    e.preventDefault();
                    selectTool(results[safeIndex].href);
                  }
                }}
                placeholder={t("palette.placeholder")}
                className="flex-1 min-w-0 bg-transparent text-[17px] text-[var(--label)] placeholder:text-[var(--label-tertiary)] focus:outline-none"
              />

              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.10] text-[var(--label-secondary)] hover:text-[var(--label)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span className="hidden sm:inline-block rounded-full bg-white/[0.08] px-2.5 py-1 font-mono text-[11px] text-[var(--label-tertiary)]">
                  {t("palette.esc")}
                </span>
              )}
            </div>

            <div className="no-scrollbar max-h-[62vh] sm:max-h-[460px] overflow-y-auto px-0.5">
              {results.length === 0 ? (
                <div className="py-16 text-center text-[15px] text-[var(--label-secondary)]">
                  {t("palette.empty")}
                </div>
              ) : (
                <LayoutGroup id="command-palette-list">
                  <div className="space-y-1">
                    {results.map((tool, index) => {
                      const isActive = index === safeIndex;
                      return (
                        <button
                          key={tool.key}
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => selectTool(tool.href)}
                          className="relative flex w-full items-center gap-4 rounded-[22px] px-3.5 py-3 text-left cursor-pointer"
                        >
                          {isActive && (
                            <motion.span
                              layoutId="palette-active-row"
                              transition={ROW_SPRING}
                              className="absolute inset-0 rounded-[22px] bg-white/[0.09]"
                            />
                          )}

                          <span
                            className={cn(
                              "relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] transition-colors duration-150",
                              isActive
                                ? "bg-[#f5f5f7] text-black"
                                : "bg-white/[0.07] text-[var(--label)]"
                            )}
                          >
                            <ToolIcon toolKey={tool.key} className="h-6 w-6" />
                          </span>

                          <span className="relative z-10 min-w-0 flex-1 space-y-0.5">
                            <span className="block font-display text-[16px] font-semibold text-[var(--label)] truncate">
                              {t(`tools.${tool.key}.name`)}
                            </span>
                            <span className="block text-[13px] text-[var(--label-secondary)] truncate">
                              {t(`tools.${tool.key}.description`)}
                            </span>
                          </span>

                          <span className="relative z-10 hidden sm:inline-flex items-center gap-2 shrink-0">
                            <span className="rounded-full bg-white/[0.07] px-3 py-1 text-[12px] text-[var(--label-tertiary)]">
                              {t(`categories.${tool.category}`)}
                            </span>
                            <ArrowUpRight
                              className={cn(
                                "h-4 w-4 transition-all duration-150",
                                isActive
                                  ? "text-[var(--label)] translate-x-0.5 -translate-y-0.5"
                                  : "text-[var(--label-tertiary)] opacity-40"
                              )}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between px-3 pt-2.5 border-t border-white/[0.06] text-[12px] text-[var(--label-tertiary)]">
              <span>{results.length} / {TOOLS.length}</span>
              <span className="hidden sm:inline font-mono text-[11px]">
                ↑ ↓ · Enter · Esc
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
