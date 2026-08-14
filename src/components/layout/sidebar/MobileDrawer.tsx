"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  IconHome, IconInfo, IconSettings, IconStar,
  IconBook, IconWrench, IconClose, IconTerminal,
} from "@/components/ui/Icons";
import { useApiStatus } from "@/components/providers/ApiStatusProvider";
import { useQuickAccessContext } from "@/components/providers/QuickAccessProvider";
import type { ToolItem, FavToggleFn } from "./types";

interface Props {
  toolItems: ToolItem[];
  favs: string[];
  onToggleFav: FavToggleFn;
  onOpenSettings: () => void;
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export default function MobileDrawer({ toolItems, favs, onToggleFav, onOpenSettings, open, onClose, onOpen }: Props) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { status: apiStatus } = useApiStatus();
  const { quickAccess, setOpenTool } = useQuickAccessContext();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const tr = (key: string) => mounted ? t(key) : "";

  const isActive = (href: string) => pathname === href;

  const favTools = useMemo(() => toolItems.filter((item) => favs.includes(item.key)), [favs, toolItems]);

  const handleToolClick = (e: React.MouseEvent, href: string) => {
    if (quickAccess && href.startsWith("/tools/")) {
      e.preventDefault();
      const toolKey = href.replace("/tools/", "");
      setOpenTool(toolKey);
      onClose();
    }
  };

  const pillItems = [
    { href: "/",            icon: <IconHome className="h-4 w-4" />,        label: tr("nav.home"),        active: isActive("/") },
    { href: "/docs",        icon: <IconBook className="h-4 w-4" />,        label: tr("nav.docs"),        active: isActive("/docs") },
    { href: "/about",       icon: <IconInfo className="h-4 w-4" />,        label: tr("nav.about"),       active: isActive("/about") },
  ];

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
              onClick={onClose}
            />

            <motion.div
              key="drawer"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[2rem] bg-[#111115] flex flex-col shadow-2xl"
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 68px)" }}
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="h-1.5 w-10 rounded-full bg-white/10" />
              </div>

              <div className="flex items-center justify-between px-6 py-2">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{tr("nav.tools")}</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] text-zinc-400 hover:bg-white/[0.1] hover:text-white transition-colors"
                  aria-label="Kapat"
                >
                  <IconClose className="h-3.5 w-3.5" />
                </button>
              </div>

              {favTools.length > 0 && (
                <div className="px-5 pb-2">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    {tr("sidebar.favorites")}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {favTools.map((item) => (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={(e) => handleToolClick(e, item.href)}
                        className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-xs font-medium transition-colors ${
                          isActive(item.href)
                            ? "bg-indigo-600 text-white font-semibold"
                            : "bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <span className="shrink-0">{item.icon}</span>
                        <span className="truncate">{t(`nav.${item.key}`)}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 h-px bg-white/[0.04]" />
                </div>
              )}

              <div className="flex items-center justify-between px-6 pt-2 pb-3">
                <Link
                  href="/status"
                  onClick={onClose}
                  className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                    isActive("/status") ? "bg-white/[0.08] text-white font-semibold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    apiStatus === "ok" ? "bg-emerald-500" : apiStatus === "error" ? "bg-red-500" : "bg-zinc-600"
                  }`} />
                  {tr("nav.status")}
                </Link>
                <button
                  type="button"
                  onClick={() => { onClose(); onOpenSettings(); }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  <IconSettings className="h-4 w-4" />
                  {tr("nav.settings")}
                </button>
              </div>

              <div className="px-5 pb-6 overflow-y-auto" style={{ maxHeight: "55vh" }}>
                <div className="grid grid-cols-2 gap-2">
                  {toolItems.map((item) => (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={(e) => handleToolClick(e, item.href)}
                      className={`group flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-xs font-medium transition-colors ${
                        isActive(item.href)
                          ? "bg-indigo-600 text-white font-semibold"
                          : "bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      <span className="truncate flex-1">{t(`nav.${item.key}`)}</span>
                      <button
                        type="button"
                        onClick={(e) => onToggleFav(item.key, e)}
                        className={`ml-auto shrink-0 transition-opacity ${favs.includes(item.key) ? 'text-amber-400' : 'opacity-40 hover:opacity-100 text-zinc-400'}`}
                        aria-label={favs.includes(item.key) ? tr("sidebar.removeFavorite") : tr("sidebar.addFavorite")}
                      >
                        <IconStar filled={favs.includes(item.key)} className="h-3.5 w-3.5" />
                      </button>
                    </Link>
                  ))}
                </div>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.nav
        initial={false}
        animate={{ y: open ? 20 : 0, scale: open ? 0.96 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 35 }}
        className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2"
      >
        <div className="flex items-center gap-1 rounded-full bg-[#111115]/95 px-2 py-1.5 shadow-2xl backdrop-blur-xl">
          {pillItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                item.active
                  ? "text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
              aria-label={item.label}
            >
              {item.active && (
                <motion.span
                  layoutId="pill-active"
                  className="absolute inset-0 rounded-full bg-white/[0.08]"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <span className="relative z-10">{item.icon}</span>
            </Link>
          ))}

          <div className="mx-1 h-4 w-px bg-white/10" />

          <button
            type="button"
            onClick={() => open ? onClose() : onOpen()}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              open || pathname.startsWith("/tools")
                ? "bg-indigo-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
            aria-label={tr("nav.tools")}
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <IconClose className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="tools"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <IconWrench className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>
    </>
  );
}
