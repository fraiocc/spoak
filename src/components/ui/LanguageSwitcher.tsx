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
    <div className="flex items-center p-1 rounded-full border border-glass-border bg-black/20 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]">
      {LANGS.map(({ code, label }) => {
        const isActive = i18n.language === code || (i18n.language?.startsWith(code));
        return (
          <button
            key={code}
            onClick={() => i18n.changeLanguage(code)}
            className={`relative px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              isActive ? "text-white" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="active-lang"
                className="absolute inset-0 rounded-full bg-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              />
            )}
            <span className="relative z-10 tracking-wider">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
