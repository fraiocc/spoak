"use client";

import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

const LANGS = [
  { code: "en", label: "EN" },
  { code: "tr", label: "TR" },
  { code: "ru", label: "RU" },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="flex items-center p-1 rounded-2xl bg-white/[0.04] shadow-sm">
      {LANGS.map(({ code, label }) => {
        const isActive = i18n.language === code || i18n.language?.startsWith(code);
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="active-lang"
                className="absolute inset-0 rounded-xl bg-indigo-600 shadow-sm"
                transition={{ type: "spring", stiffness: 450, damping: 30 }}
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
