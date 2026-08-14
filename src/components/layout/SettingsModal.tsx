"use client";

import { useTranslation } from "react-i18next";
import BaseModal from "@/components/ui/BaseModal";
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
    <BaseModal open={open} onClose={onClose} title={t("settings.title")} maxWidth="max-w-md">
      <div className="space-y-4 py-2">
        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03]">
          <div>
            <p className="text-sm font-medium text-white">{t("settings.language")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t("settings.languageDesc")}</p>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03]">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium text-white">{t("settings.quickAccess")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t("settings.quickAccessDesc")}</p>
          </div>
          <button
            role="switch"
            aria-checked={quickAccess}
            onClick={() => setQuickAccess(!quickAccess)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out p-1 ${
              quickAccess ? "bg-indigo-600" : "bg-white/[0.1]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                quickAccess ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03]">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium text-white">{t("settings.multiTool")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t("settings.multiToolDesc")}</p>
          </div>
          <button
            role="switch"
            aria-checked={multiTool}
            onClick={() => setMultiTool(!multiTool)}
            disabled={!quickAccess}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out p-1 ${
              multiTool && quickAccess ? "bg-indigo-600" : "bg-white/[0.1]"
            } ${!quickAccess ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                multiTool && quickAccess ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03]">
          <div>
            <p className="text-sm font-medium text-white">{t("settings.version")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t("settings.versionDesc")}</p>
          </div>
          <span className="text-xs text-zinc-500 font-mono bg-white/[0.04] px-2.5 py-1 rounded-lg">
            v{pkg.version}
          </span>
        </div>
      </div>
    </BaseModal>
  );
}
