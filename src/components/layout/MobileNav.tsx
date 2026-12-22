"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useDragControls,
  useMotionValue,
  useSpring,
  type PanInfo,
} from "motion/react";
import { ChevronDown, Home, LayoutGrid, Search, Star, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/ui/BrandMark";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { TOOLS, type ToolDef } from "@/lib/tools";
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

const SHEET_SPRING = { type: "spring" as const, stiffness: 420, damping: 38, mass: 0.8 };
const TAB_SPRING = { type: "spring" as const, stiffness: 520, damping: 36, mass: 0.5 };
const DOCK_PAD = 6;

type DockIndex = 0 | 1 | 2;

interface MobileNavProps {
  onOpenPalette: () => void;
}

export function MobileNav({ onOpenPalette }: MobileNavProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draggingDock, setDraggingDock] = useState(false);
  const [scrubIndex, setScrubIndex] = useState<DockIndex | null>(null);

  const dockRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const scrubRef = useRef<DockIndex | null>(null);
  const slotWidthRef = useRef(0);
  const dragControls = useDragControls();

  const targetX = useMotionValue(0);
  const pillX = useSpring(targetX, { stiffness: 560, damping: 38, mass: 0.45 });
  const targetScale = useMotionValue(1);
  const pillScale = useSpring(targetScale, { stiffness: 540, damping: 32, mass: 0.45 });

  const favsRaw = useSyncExternalStore(subscribeFavs, getFavsSnapshot, () => "[]");
  const favs = useMemo(() => parseFavs(favsRaw), [favsRaw]);

  const activeLang: SupportedLang = i18n.language?.startsWith("en") ? "en" : "tr";

  const committedIndex: DockIndex = sheetOpen
    ? 1
    : pathname.startsWith("/tools")
      ? 1
      : 0;

  const activeIndex: DockIndex = scrubIndex ?? committedIndex;

  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;

    function measure(snap: boolean) {
      if (!el) return;
      const inner = el.clientWidth - DOCK_PAD * 2;
      const slot = inner / 3;
      slotWidthRef.current = slot;
      if (!draggingRef.current) {
        const next = committedIndex * slot;
        if (snap) {
          targetX.jump(next);
          pillX.jump(next);
        } else {
          targetX.set(next);
        }
      }
    }

    measure(true);
    const ro = new ResizeObserver(() => measure(true));
    ro.observe(el);
    return () => ro.disconnect();
  }, [committedIndex, pillX, targetX]);

  useEffect(() => {
    if (draggingRef.current) return;
    if (slotWidthRef.current > 0) {
      targetX.set(committedIndex * slotWidthRef.current);
    }
  }, [committedIndex, targetX]);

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

  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return TOOLS;
    return TOOLS.filter((tool) => {
      const name = t(`tools.${tool.key}.name`).toLowerCase();
      const desc = t(`tools.${tool.key}.description`).toLowerCase();
      return name.includes(normalized) || desc.includes(normalized) || tool.key.includes(normalized);
    });
  }, [query, t]);

  function closeSheet() {
    setSheetOpen(false);
    setQuery("");
  }

  function activateIndex(index: DockIndex) {
    if (index === 0) {
      closeSheet();
      if (pathname !== "/") router.push("/");
      return;
    }
    if (index === 1) {
      setSheetOpen((v) => !v);
      return;
    }
    closeSheet();
    onOpenPalette();
  }

  function computeFromClientX(clientX: number) {
    const el = dockRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const inner = rect.width - DOCK_PAD * 2;
    const slot = inner / 3;
    slotWidthRef.current = slot;
    const relX = Math.max(0, Math.min(inner, clientX - rect.left - DOCK_PAD));
    const idx = Math.min(2, Math.max(0, Math.floor(relX / slot))) as DockIndex;
    const x = Math.max(0, Math.min(inner - slot, relX - slot / 2));
    return { idx, x, slot };
  }

  function handleDockPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const hit = computeFromClientX(e.clientX);
    if (!hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    scrubRef.current = hit.idx;
    setDraggingDock(true);
    setScrubIndex(hit.idx);
    targetScale.set(1.06);
    targetX.set(hit.x);
  }

  function handleDockPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    const hit = computeFromClientX(e.clientX);
    if (!hit) return;
    targetX.set(hit.x);
    if (scrubRef.current !== hit.idx) {
      scrubRef.current = hit.idx;
      setScrubIndex(hit.idx);
    }
  }

  function handleDockPointerCancel(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    draggingRef.current = false;
    scrubRef.current = null;
    setDraggingDock(false);
    setScrubIndex(null);
    targetScale.set(1);
    targetX.set(committedIndex * slotWidthRef.current);
  }

  function handleDockPointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const target = scrubRef.current;
    draggingRef.current = false;
    scrubRef.current = null;
    setDraggingDock(false);
    setScrubIndex(null);
    targetScale.set(1);

    if (target !== null) {
      if (target === 2) {
        targetX.set(committedIndex * slotWidthRef.current);
      } else {
        targetX.set(target * slotWidthRef.current);
      }
      activateIndex(target);
    }
  }

  function handleSheetDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.y > 100 || info.velocity.y > 420) {
      closeSheet();
    }
  }

  const dockItems: { index: DockIndex; label: string; icon: typeof Home }[] = [
    { index: 0, label: t("nav.home"), icon: Home },
    { index: 1, label: t("nav.tools"), icon: LayoutGrid },
    { index: 2, label: t("nav.commandHint"), icon: Search },
  ];

  const activeTool = TOOLS.find((tool) => pathname === tool.href) ?? null;

  return (
    <div className="md:hidden">
      <header className="flex items-center justify-between gap-2 px-4 pt-4 pb-1">
        <Link href="/" className="inline-flex items-center gap-2 shrink-0">
          <BrandMark className="h-7 w-7" />
          <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[var(--label)]">
            {t("brand.name")}
          </span>
        </Link>

        {activeTool && (
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--label)] active:scale-95 transition-transform cursor-pointer"
          >
            <ToolIcon toolKey={activeTool.key} className="h-4 w-4 shrink-0" />
            <span className="truncate">{t(`tools.${activeTool.key}.name`)}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--label-tertiary)]" />
          </button>
        )}

        <LayoutGroup id="mobile-lang">
          <div
            role="group"
            aria-label={t("nav.language")}
            className="grid grid-cols-2 rounded-full bg-[var(--surface)] p-1"
          >
            {(["tr", "en"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLang(lang)}
                className={cn(
                  "relative rounded-full px-3 py-1 text-[11px] font-semibold uppercase transition-colors duration-200 cursor-pointer",
                  activeLang === lang ? "text-black" : "text-[var(--label-secondary)]"
                )}
              >
                {activeLang === lang && (
                  <motion.span
                    layoutId="mobile-lang-pill"
                    transition={TAB_SPRING}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7]"
                  />
                )}
                <span className="relative z-10">{lang}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </header>

      <nav
        aria-label={t("nav.tools")}
        className="fixed bottom-4 inset-x-4 z-40 mx-auto max-w-sm select-none touch-none"
      >
        <div
          ref={dockRef}
          onPointerDown={handleDockPointerDown}
          onPointerMove={handleDockPointerMove}
          onPointerUp={handleDockPointerEnd}
          onPointerCancel={handleDockPointerCancel}
          className="ui-sidebar relative grid grid-cols-3 items-center rounded-full p-1.5"
        >
          <motion.span
            style={{
              x: pillX,
              scale: pillScale,
              width: "calc((100% - 12px) / 3)",
            }}
            className={cn(
              "pointer-events-none absolute left-1.5 top-1.5 bottom-1.5 rounded-full bg-[#f5f5f7] will-change-transform",
              draggingDock && "shadow-[0_6px_20px_rgba(255,255,255,0.22)]"
            )}
          />

          {dockItems.map(({ index, label, icon: Icon }) => {
            const isActive = activeIndex === index;
            return (
              <div
                key={index}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activateIndex(index);
                  }
                }}
                className={cn(
                  "relative z-10 flex h-12 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-colors duration-150 cursor-pointer",
                  isActive ? "text-black" : "text-[var(--label-secondary)]"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeSheet}
              className="absolute inset-0 bg-black/70"
            />
            <motion.div
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.05, bottom: 0.5 }}
              onDragEnd={handleSheetDragEnd}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SHEET_SPRING}
              className="ui-sidebar relative z-10 flex max-h-[84vh] w-full flex-col rounded-t-[32px] px-4 pt-2 pb-6 will-change-transform"
            >
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="touch-none cursor-grab active:cursor-grabbing py-2"
              >
                <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/25" />

                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-[20px] font-semibold text-[var(--label)]">
                    {t("nav.tools")}
                  </h2>
                  <button
                    type="button"
                    onClick={closeSheet}
                    aria-label={t("nav.closeMenu")}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fill)] text-[var(--label-secondary)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4 mt-2 flex h-11 items-center gap-2.5 rounded-full bg-[var(--fill)] px-4">
                <Search className="h-4 w-4 text-[var(--label-tertiary)] shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("nav.search")}
                  className="flex-1 bg-transparent text-[15px] text-[var(--label)] placeholder:text-[var(--label-tertiary)] focus:outline-none"
                />
              </div>

              {favTools.length > 0 && !query.trim() && (
                <div className="mb-4 space-y-2">
                  <p className="px-1 text-[12px] font-medium text-[var(--label-tertiary)]">
                    {t("nav.favorites")}
                  </p>
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {favTools.map((tool) => (
                      <Link
                        key={tool.key}
                        href={tool.href}
                        onClick={closeSheet}
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/[0.08] px-3.5 py-2 text-[13px] font-medium text-[var(--label)]"
                      >
                        <ToolIcon toolKey={tool.key} className="h-4 w-4" />
                        <span>{t(`tools.${tool.key}.name`)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto overscroll-contain space-y-1.5 min-h-0">
                {filteredTools.map((tool) => {
                  const active = pathname === tool.href;
                  const isFav = favs.includes(tool.key);
                  return (
                    <div
                      key={tool.key}
                      className={cn(
                        "flex items-center gap-2 rounded-[22px] p-2 transition-colors",
                        active ? "bg-white text-black" : "bg-white/[0.04]"
                      )}
                    >
                      <Link
                        href={tool.href}
                        onClick={closeSheet}
                        className="flex flex-1 min-w-0 items-center gap-3.5"
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px]",
                            active ? "bg-black/10 text-black" : "bg-white/[0.07] text-[var(--label)]"
                          )}
                        >
                          <ToolIcon toolKey={tool.key} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[15px] font-semibold truncate">
                            {t(`tools.${tool.key}.name`)}
                          </span>
                          <span
                            className={cn(
                              "block text-[12px] truncate",
                              active ? "text-black/65" : "text-[var(--label-secondary)]"
                            )}
                          >
                            {t(`tools.${tool.key}.description`)}
                          </span>
                        </span>
                      </Link>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.78 }}
                        onClick={() => toggleFav(tool.key)}
                        aria-label={t(`tools.${tool.key}.name`)}
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer",
                          active
                            ? "text-black/70"
                            : isFav
                              ? "text-[var(--label)]"
                              : "text-[var(--label-tertiary)]"
                        )}
                      >
                        <Star className="h-4 w-4" fill={isFav ? "currentColor" : "none"} />
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
