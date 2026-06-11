"use client";

import { useTranslation } from "react-i18next";
import Modal from "@/components/ui/Modal";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { useQuickAccessContext } from "@/components/providers/QuickAccessProvider";
import pkg from "../../../package.json";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { t } = useTranslation();
  const { quickAccess, setQuickAccess, multiTool, setMultiTool } = useQuickAccessContext();

  return (
    <Modal open={open} onClose={onClose} title={t("settings.title")}>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">{t("settings.language")}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{t("settings.languageDesc")}</p>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="border-t border-glass-border pt-5 flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-white">{t("settings.quickAccess")}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{t("settings.quickAccessDesc")}</p>
          </div>
          <button
            role="switch"
            aria-checked={quickAccess}
            onClick={() => setQuickAccess(!quickAccess)}
            className={`group relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border transition-all duration-300 ease-out p-[3px] ${quickAccess
              ? "bg-primary/90 border-primary shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
              : "glass-button border-glass-border shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
              }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-all duration-300 ease-out group-hover:scale-110 group-active:w-8 ${quickAccess ? "translate-x-6 group-active:translate-x-4" : "translate-x-0"
                }`}
            />
          </button>
        </div>

        <div className="border-t border-glass-border pt-5 flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-white">{t("settings.multiTool")}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{t("settings.multiToolDesc")}</p>
          </div>
          <button
            role="switch"
            aria-checked={multiTool}
            onClick={() => setMultiTool(!multiTool)}
            disabled={!quickAccess}
            className={`group relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border transition-all duration-300 ease-out p-[3px] ${multiTool && quickAccess
              ? "bg-primary/90 border-primary shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
              : "glass-button border-glass-border shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
              } ${!quickAccess ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-all duration-300 ease-out group-hover:scale-110 group-active:w-8 ${multiTool && quickAccess ? "translate-x-6 group-active:translate-x-4" : "translate-x-0"
                }`}
            />
          </button>
        </div>

        <div className="border-t border-glass-border pt-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-white">{t("settings.version")}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{t("settings.versionDesc")}</p>
          </div>
          <span className="text-xs text-zinc-600 font-mono">{pkg.version}</span>
        </div>
      </div>
    </Modal>
  );
}
