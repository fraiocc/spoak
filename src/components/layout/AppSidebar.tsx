"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Home, Search, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/ui/BrandMark";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { TOOLS, TOOL_CATEGORIES, type ToolDef } from "@/lib/tools";
import i18n, { LANG_STORAGE_KEY, type SupportedLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const FAVS_STORAGE_KEY = "spoak_favs";
const favListeners = new Set<() => void>();

function subscribeFavs(callback: () => void) {
  favListeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    favListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getFavsSnapshot(): string {
  try {
    return window.localStorage.getItem(FAVS_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseFavs(raw: string): ToolDef["key"][] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((k): k is ToolDef["key"] =>
      TOOLS.some((tool) => tool.key === k)
    );
  } catch {
    return [];
  }
}

interface AppSidebarProps {
  onOpenPalette: () => void;
}

const SOFT_SPRING = { type: "spring" as const, stiffness: 400, damping: 34 };

export function AppSidebar({ onOpenPalette }: AppSidebarProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const favsRaw = useSyncExternalStore(subscribeFavs, getFavsSnapshot, () => "[]");
  const favs = useMemo(() => parseFavs(favsRaw), [favsRaw]);

  const activeLang: SupportedLang = i18n.language?.startsWith("en") ? "en" : "tr";

  function setLang(lang: SupportedLang) {
    void i18n.changeLanguage(lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      return;
    }
  }

  function toggleFav(key: ToolDef["key"]) {
    const next = favs.includes(key)
      ? favs.filter((item) => item !== key)
      : [...favs, key];
    try {
      window.localStorage.setItem(FAVS_STORAGE_KEY, JSON.stringify(next));
      favListeners.forEach((cb) => cb());
    } catch {
      return;
    }
  }

  const favTools = useMemo(
    () => TOOLS.filter((tool) => favs.includes(tool.key)),
    [favs]
  );

  function renderToolRow(tool: ToolDef, section: "fav" | "all") {
    const active = pathname === tool.href;
    const isFav = favs.includes(tool.key);
    return (
      <motion.li
        key={`${section}-${tool.key}`}
        layout
        initial={{ opacity: 0, y: -4, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4, scale: 0.96 }}
        transition={SOFT_SPRING}
        className="group flex items-center gap-0.5"
      >
        <Link
          href={tool.href}
          className={cn(
            "relative flex flex-1 min-w-0 items-center gap-2.5 rounded-[14px] px-3 py-2 text-[13.5px] font-medium transition-colors duration-150",
            active
              ? "text-[#09090b]"
              : "text-[var(--label-secondary)] hover:bg-white/[0.06] hover:text-[var(--label)]"
          )}
        >
          {active && section === "all" && (
            <motion.span
              layoutId="desktop-sidebar-active"
              transition={SOFT_SPRING}
              className="absolute inset-0 rounded-[14px] bg-[#f5f5f7]"
            />
          )}
          <span className="relative z-10 inline-flex shrink-0">
            <ToolIcon toolKey={tool.key} className="h-[18px] w-[18px]" />
          </span>
          <span className="relative z-10 truncate">{t(`tools.${tool.key}.name`)}</span>
        </Link>
        <motion.button
          type="button"
          whileTap={{ scale: 0.78 }}
          onClick={() => toggleFav(tool.key)}
          aria-label={t(`tools.${tool.key}.name`)}
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-150 cursor-pointer",
            isFav
              ? "text-[var(--label)]"
              : "text-[var(--label-tertiary)] opacity-0 group-hover:opacity-100 hover:bg-white/[0.07] hover:text-[var(--label)]"
          )}
        >
          <motion.span
            key={isFav ? "starred" : "unstarred"}
            initial={isFav ? { scale: 0.6, rotate: -24 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 20 }}
            className="inline-flex"
          >
            <Star className="h-3.5 w-3.5" fill={isFav ? "currentColor" : "none"} />
          </motion.span>
        </motion.button>
      </motion.li>
    );
  }

  return (
    <aside className="hidden md:flex md:w-[272px] md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen md:p-3">
      <LayoutGroup id="desktop-sidebar">
        <div className="ui-sidebar flex h-full flex-col rounded-[28px] p-3">
          <div className="flex items-center justify-between px-2 pt-1 pb-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-full px-2 py-1.5 transition-colors hover:bg-white/[0.06]"
            >
              <motion.span
                whileHover={{ rotate: -10, scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 450, damping: 22 }}
                className="inline-flex"
              >
                <BrandMark className="h-6 w-6" />
              </motion.span>
              <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--label)]">
                {t("brand.name")}
              </span>
            </Link>
            <span className="pr-2 font-mono text-[11px] text-[var(--label-tertiary)]">
              v2
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="ui-button mb-3 flex h-10 w-full items-center justify-between rounded-full px-3.5 text-[13px] text-[var(--label-secondary)] hover:text-[var(--label)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              {t("nav.search")}
            </span>
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-[var(--label-secondary)]">
              ⌘K
            </span>
          </button>

          <nav className="no-scrollbar flex-1 overflow-y-auto space-y-4 min-h-0 px-0.5 pb-4 [mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)]">
            <Link
              href="/"
              className={cn(
                "relative flex items-center gap-2.5 rounded-[14px] px-3 py-2 text-[13.5px] font-medium transition-colors duration-150",
                pathname === "/"
                  ? "text-[#09090b]"
                  : "text-[var(--label-secondary)] hover:bg-white/[0.06] hover:text-[var(--label)]"
              )}
            >
              {pathname === "/" && (
                <motion.span
                  layoutId="desktop-sidebar-active"
                  transition={SOFT_SPRING}
                  className="absolute inset-0 rounded-[14px] bg-[#f5f5f7]"
                />
              )}
              <Home className="relative z-10 h-[18px] w-[18px]" />
              <span className="relative z-10">{t("nav.home")}</span>
            </Link>

            <AnimatePresence initial={false}>
              {favTools.length > 0 && (
                <motion.div
                  key="favs-section"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="space-y-1 pb-1">
                    <p className="px-3 pb-1 text-[11.5px] font-medium text-[var(--label-tertiary)]">
                      {t("nav.favorites")}
                    </p>
                    <ul className="space-y-0.5">
                      <AnimatePresence initial={false} mode="popLayout">
                        {favTools.map((tool) => renderToolRow(tool, "fav"))}
                      </AnimatePresence>
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {TOOL_CATEGORIES.map((cat) => {
              const group = TOOLS.filter((tool) => tool.category === cat);
              return (
                <div key={cat} className="space-y-0.5">
                  <p className="px-3 pb-1 text-[11.5px] font-medium text-[var(--label-tertiary)]">
                    {t(`categories.${cat}`)}
                  </p>
                  <ul className="space-y-0.5">
                    {group.map((tool) => renderToolRow(tool, "all"))}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="pt-2 px-0.5">
            <div
              role="group"
              aria-label={t("nav.language")}
              className="grid w-full grid-cols-2 rounded-full bg-white/[0.06] p-1"
            >
              {(["tr", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLang(lang)}
                  className={cn(
                    "relative rounded-full py-1.5 text-[12px] font-semibold uppercase transition-colors duration-200 cursor-pointer",
                    activeLang === lang
                      ? "text-[#09090b]"
                      : "text-[var(--label-secondary)] hover:text-[var(--label)]"
                  )}
                >
                  {activeLang === lang && (
                    <motion.span
                      layoutId="desktop-lang-pill"
                      transition={SOFT_SPRING}
                      className="absolute inset-0 rounded-full bg-[#f5f5f7]"
                    />
                  )}
                  <span className="relative z-10">{lang}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </LayoutGroup>
    </aside>
  );
}
