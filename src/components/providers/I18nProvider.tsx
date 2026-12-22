"use client";

import { useEffect, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import i18n, { LANG_STORAGE_KEY, type SupportedLang } from "@/lib/i18n";

function readStoredLang(): SupportedLang | null {
  try {
    const value = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (value === "en" || value === "tr") return value;
  } catch {
    return null;
  }
  return null;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const stored = readStoredLang();
    const browserLang: SupportedLang = navigator.language.toLowerCase().startsWith("en") ? "en" : "tr";
    const nextLang = stored ?? browserLang;
    if (i18n.language !== nextLang) {
      void i18n.changeLanguage(nextLang);
    }
    document.documentElement.lang = nextLang;

    const handleChange = (lng: string) => {
      document.documentElement.lang = lng.startsWith("en") ? "en" : "tr";
    };
    i18n.on("languageChanged", handleChange);
    return () => {
      i18n.off("languageChanged", handleChange);
    };
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
