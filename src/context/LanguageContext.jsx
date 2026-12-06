import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { translations } from "../i18n/translations.js";

const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);

const LANG_KEY = "sahulat_lang";

export function LanguageProvider({ children }) {
  // Remember the choice between visits
  const [lang, setLang] = useState(localStorage.getItem(LANG_KEY) || "en");

  // Whenever the language changes: save it, and flip the whole page direction.
  // dir="rtl" is what makes Urdu layouts mirror correctly.
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  // t("key") returns the text in the current language, falling back to English
  const t = useCallback(
    (key) => translations[lang][key] ?? translations.en[key] ?? key,
    [lang]
  );

  const toggleLanguage = () => setLang((current) => (current === "en" ? "ur" : "en"));

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
