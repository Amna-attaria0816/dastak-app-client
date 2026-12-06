import { Languages } from "lucide-react";
import { useLanguage } from "../context/LanguageContext.jsx";

// Button shows the name of the language you can switch TO
export default function LanguageSwitch() {
  const { t, toggleLanguage } = useLanguage();
  return (
    <button type="button" onClick={toggleLanguage} className="btn-ghost !px-3 !py-2 text-xs">
      <Languages size={16} />
      {t("languageName")}
    </button>
  );
}
