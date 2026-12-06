import { Link } from "react-router-dom";
import { DoorClosed } from "lucide-react";
import { Aurora } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <Aurora />
      <div className="flex flex-col items-center gap-3">
        <DoorClosed size={84} className="origin-bottom animate-knock text-brand-500" />
        <h1 className="font-display text-7xl font-extrabold">404</h1>
        <p className="text-ink-soft">{t("pageNotFound")}</p>
        <Link to="/dashboard" className="btn-primary mt-2">
          {t("backHome")}
        </Link>
      </div>
    </div>
  );
}
