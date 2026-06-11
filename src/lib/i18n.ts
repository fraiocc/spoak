"use client";

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "@/locales/en.json";
import tr from "@/locales/tr.json";
import ru from "@/locales/ru.json";

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: en },
        tr: { translation: tr },
        ru: { translation: ru },
      },
      fallbackLng: "en",
      supportedLngs: ["en", "tr", "ru"],
      interpolation: { escapeValue: false },
      detection: {
        order: ["localStorage", "navigator"],
        lookupLocalStorage: "spoak_lang",
        caches: ["localStorage"],
      },
    });
}

export default i18n;
