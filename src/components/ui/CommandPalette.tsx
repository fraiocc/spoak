"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { IconSearch, IconClose, IconClock, IconChevronRight } from "@/components/ui/Icons";
import { TOOLS } from "@/lib/tools";
import { fuzzySearch, type SearchItem } from "@/lib/fuzzySearch";
import { useQuickAccessContext } from "@/components/providers/QuickAccessProvider";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  recentSearches: string[];
  onAddRecent: (query: string) => void;
  onClearRecent: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  recentSearches,
  onAddRecent,
  onClearRecent,
}: CommandPaletteProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { quickAccess, setOpenTool } = useQuickAccessContext();
  const [query, setQueryState] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    setSelectedIndex(0);
  }, []);

  const searchItems: SearchItem[] = useMemo(() => {
    const tools = TOOLS.map((tool) => ({
      id: tool.key,
      title: t(`nav.${tool.key}`),
      description: t(`quickLinks.${tool.key}`),
      href: tool.href,
      category: "tool" as const,
      keywords: [tool.key],
      icon: tool.icon,
    }));
    
    const pages: SearchItem[] = [
      { id: "home", title: t("nav.home"), href: "/", category: "page", keywords: ["anasayfa", "main"] },
      { id: "docs", title: t("nav.docs"), href: "/docs", category: "page", keywords: ["döküman", "guide", "documentation"] },
      { id: "about", title: t("nav.about"), href: "/about", category: "page", keywords: ["hakkında", "info"] },
      { id: "status", title: t("nav.status"), href: "/status", category: "page", keywords: ["durum", "health", "api"] },
    ];
    
    return [...tools, ...pages];
  }, [t]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return fuzzySearch(searchItems, query).slice(0, 8);
  }, [query, searchItems]);

  useLayoutEffect(() => {
    if (isOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, setQuery]);

  const handleSelect = useCallback((item: SearchItem) => {
    onAddRecent(query);
    onClose();

    if (item.category === "tool" && quickAccess) {
      const toolKey = item.href.replace("/tools/", "");
      setOpenTool(toolKey);
    } else {
      router.push(item.href);
    }
  }, [query, onAddRecent, onClose, quickAccess, setOpenTool, router]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        handleSelect(results[selectedIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose, handleSelect]);

  const handleRecentClick = (search: string) => {
    setQuery(search);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -16 }}
          transition={{ duration: 0.2, type: "spring", stiffness: 350, damping: 30 }}
          className="relative w-full max-w-2xl rounded-[2rem] bg-[#111115] shadow-2xl overflow-hidden border border-white/[0.04]"
        >
          <div className="flex items-center gap-3 px-6 py-4.5 bg-[#141418] border-b border-white/[0.04]">
            <IconSearch className="h-5 w-5 text-zinc-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder") || "Araç, sayfa, döküman ara..."}
              className="flex-1 bg-transparent text-white placeholder-zinc-500 outline-none text-sm"
            />
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.05] text-zinc-400 hover:bg-white/[0.1] hover:text-white transition-colors"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-[55vh] overflow-y-auto p-3">
            {!query.trim() && recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-xs font-semibold text-zinc-500">
                    {t("search.recent") || "Son Aramalar"}
                  </p>
                  <button
                    type="button"
                    onClick={onClearRecent}
                    className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {t("search.clear") || "Temizle"}
                  </button>
                </div>
                <div className="space-y-1 mt-1">
                  {recentSearches.map((search, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleRecentClick(search)}
                      className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left hover:bg-white/[0.04] transition-colors group text-sm text-zinc-400 hover:text-white"
                    >
                      <IconClock className="h-4 w-4 text-zinc-600 group-hover:text-zinc-400 shrink-0" />
                      <span className="truncate">{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {query.trim() && results.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm text-zinc-500">{t("search.noResults") || "Sonuç bulunamadı"}</p>
              </div>
            )}

            {results.length > 0 && (
              <div className="space-y-1">
                {results.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                      i === selectedIndex
                        ? "bg-indigo-600 text-white"
                        : "hover:bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    {item.icon && (
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                        i === selectedIndex
                          ? "bg-white/20 text-white"
                          : "bg-white/[0.04] text-zinc-400"
                      }`}>
                        {item.icon}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${i === selectedIndex ? "text-white font-semibold" : "text-zinc-200"}`}>
                        {item.title}
                      </p>
                      {item.description && (
                        <p className={`text-xs truncate mt-0.5 ${i === selectedIndex ? "text-indigo-200" : "text-zinc-500"}`}>
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[11px] px-2 py-0.5 rounded-lg ${
                        i === selectedIndex
                          ? "bg-white/20 text-white"
                          : "bg-white/[0.04] text-zinc-500"
                      }`}>
                        {t(`search.category.${item.category}`)}
                      </span>
                      <IconChevronRight className={`h-3.5 w-3.5 ${
                        i === selectedIndex ? "text-white" : "text-zinc-600"
                      }`} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 bg-[#0e0e11] border-t border-white/[0.04] flex items-center justify-between text-xs text-zinc-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <kbd className="px-1.5 py-0.5 rounded-lg bg-white/[0.06] font-mono text-[10px]">↑↓</kbd>
                {t("search.navigate") || "Gezin"}
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="px-1.5 py-0.5 rounded-lg bg-white/[0.06] font-mono text-[10px]">↵</kbd>
                {t("search.select") || "Seç"}
              </span>
            </div>
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded-lg bg-white/[0.06] font-mono text-[10px]">esc</kbd>
              {t("search.close") || "Kapat"}
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
