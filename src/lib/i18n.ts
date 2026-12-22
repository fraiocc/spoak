import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/locales/en.json";
import tr from "@/locales/tr.json";

export const LANG_STORAGE_KEY = "spoak_lang";
export type SupportedLang = "en" | "tr";

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      tr: { translation: tr },
    },
    lng: "tr",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
}

export default i18n;
