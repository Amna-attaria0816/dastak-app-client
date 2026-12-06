import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useLanguage } from "../context/LanguageContext.jsx";

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative min-w-[14rem] flex-1">
      <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-mute" />
      <input className="input !ps-11" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function Select({ value, onChange, children }) {
  return (
    <select className="input !w-auto" value={value} onChange={(e) => onChange(e.target.value)}>
      {children}
    </select>
  );
}

export function Pager({ page, total, limit, onPage }) {
  const { t } = useLanguage();
  const pages = Math.max(Math.ceil(total / limit), 1);
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-ink-soft">
      <span>{total} {t("results")}</span>
      <div className="flex items-center gap-2">
        <button type="button" className="btn-ghost !p-2" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous"><ChevronLeft size={18} className="rtl:rotate-180" /></button>
        <span className="font-semibold">{page} / {pages}</span>
        <button type="button" className="btn-ghost !p-2" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next"><ChevronRight size={18} className="rtl:rotate-180" /></button>
      </div>
    </div>
  );
}

// Waits a moment after typing stops before the value is used (saves server calls)
import { useEffect, useState } from "react";
export function useDebounced(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), delay); return () => clearTimeout(id); }, [value, delay]);
  return v;
}

export const Table = ({ head, children }) => (
  <div className="card overflow-x-auto !p-0">
    <table className="w-full min-w-[640px] text-sm">
      <thead>
        <tr className="border-b border-brand-100 text-start text-xs font-bold text-ink-soft">
          {head.map((h) => <th key={h} className="px-4 py-3 text-start">{h}</th>)}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);
