import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import te from "./locales/te.json";

const LANG_STORAGE_KEY = "unloop.lang";
const storedLang =
  typeof window !== "undefined" ? window.localStorage.getItem(LANG_STORAGE_KEY) : null;
const initialLang =
  storedLang === "en" || storedLang === "hi" || storedLang === "te" ? storedLang : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    te: { translation: te },
  },
  lng: initialLang,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLang;
}

export default i18n;
