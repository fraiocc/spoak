"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { IconStar } from "@/components/ui/Icons";
import { useQuickAccessContext } from "@/components/providers/QuickAccessProvider";
import type { ToolItem, FavToggleFn } from "./types";

interface Props {
  item: ToolItem;
  favs: string[];
  onToggleFav: FavToggleFn;
  onClick?: () => void;
}

export default function ToolLink({ item, favs, onToggleFav, onClick }: Props) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { quickAccess, multiTool, setOpenTool, addToolWindow } = useQuickAccessContext();
  const active = pathname === item.href;
  const isFav = favs.includes(item.key);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const tr = (key: string) => mounted ? t(key) : "";

  const handleClick = (e: React.MouseEvent) => {
    if (quickAccess) {
      e.preventDefault();
      const toolKey = item.href.replace("/tools/", "");
      
      if (multiTool) {
        addToolWindow(toolKey);
      } else {
        setOpenTool(toolKey);
      }
      
      onClick?.();
    }
  };

  return (
    <li>
      <Link
        href={item.href}
        onClick={handleClick}
        className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-medium transition-colors ${
          active
            ? "bg-indigo-600 text-white font-semibold"
            : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
        }`}
      >
        <span className={`shrink-0 transition-colors ${active ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"}`}>
          {item.icon}
        </span>
        <span className="truncate flex-1">{t(`nav.${item.key}`)}</span>
        <button
          type="button"
          onClick={(e) => onToggleFav(item.key, e)}
          className={`transition-opacity ${
            isFav
              ? "opacity-100 text-amber-400"
              : "opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-zinc-400"
          }`}
          aria-label={isFav ? tr("sidebar.removeFavorite") : tr("sidebar.addFavorite")}
        >
          <IconStar filled={isFav} className="h-3.5 w-3.5" />
        </button>
      </Link>
    </li>
  );
}

