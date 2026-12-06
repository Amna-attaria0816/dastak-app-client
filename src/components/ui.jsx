import { useEffect, useState } from "react";
import { AnimatePresence, motion, animate } from "framer-motion";
import { X, Inbox, Droplets, Zap, Snowflake, Sparkles, Hammer, Wrench } from "lucide-react";

const ICON_MAP = { Droplets, Zap, Snowflake, Sparkles, Hammer, Wrench };
import { useLanguage } from "../context/LanguageContext.jsx";
import { STATUS_STYLE, CATEGORY_LOOK } from "../utils/format.js";

// ---------- Brand mark: a door with a knocking ripple ----------
export function Logo({ size = 40, animated = true }) {
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      {animated && <span className="absolute inset-0 animate-ripple rounded-2xl bg-brand-400/40" />}
      <svg viewBox="0 0 100 100" width={size} height={size} className="relative drop-shadow-md" aria-hidden="true">
        <defs>
          <linearGradient id="dk-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7C5CFF" />
            <stop offset="1" stopColor="#FF5C93" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" rx="30" fill="url(#dk-g)" />
        <path d="M33 79V40a17 17 0 0 1 34 0v39z" fill="#fff" />
        <circle cx="59" cy="60" r="4.5" fill="#FF5C93" />
      </svg>
    </span>
  );
}

// ---------- Soft animated background, mounted once in Layout and AuthShell ----------
export const Aurora = () => (
  <div className="aurora" aria-hidden="true">
    <i /><i /><i />
  </div>
);

// ---------- Page heading ----------
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ---------- Booking status chip ----------
export function StatusChip({ status }) {
  const { t } = useLanguage();
  return <span className={`chip ${STATUS_STYLE[status] || "bg-slate-100 text-slate-600"}`}>{t(`st_${status}`)}</span>;
}

export function PaymentChip({ status }) {
  const { t } = useLanguage();
  const tone = { paid: "bg-mint-300/50 text-emerald-700", unpaid: "bg-peach-300/40 text-peach-500", refunded: "bg-sky-100 text-sky-600" };
  return <span className={`chip ${tone[status] || ""}`}>{t(`pay_${status}`)}</span>;
}

// ---------- Category icon tile (icon + gradient picked by slug) ----------
export function CategoryTile({ slug, size = 48 }) {
  const look = CATEGORY_LOOK[slug] || { icon: "Wrench", grad: "from-brand-300 to-brand-500" };
  const Icon = ICON_MAP[look.icon] || Wrench;
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-soft ${look.grad}`}
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.5} />
    </span>
  );
}

// ---------- Empty and loading states ----------
export function EmptyState({ icon: Icon = Inbox, title, hint, action }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card flex flex-col items-center py-12 text-center">
      <span className="mb-4 grid h-16 w-16 animate-float place-items-center rounded-3xl bg-gradient-to-br from-brand-100 to-rose-400/30 text-brand-600">
        <Icon size={30} />
      </span>
      <p className="font-display text-xl font-bold">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-ink-soft">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function SkeletonList({ rows = 3, height = "h-24" }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`skeleton ${height}`} />
      ))}
    </div>
  );
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mb-4 rounded-2xl bg-rose-500/10 p-3 text-sm font-medium text-rose-600" role="alert">
      {message}
    </motion.p>
  );
}

// ---------- Number that counts up when it appears ----------
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString() }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const controls = animate(0, Number(value) || 0, { duration: 0.9, ease: "easeOut", onUpdate: setShown });
    return () => controls.stop();
  }, [value]);
  return <>{format(shown)}</>;
}

// ---------- Modal with spring entrance ----------
export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: 40, scale: 0.92, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative w-full max-w-md rounded-3xl border border-white bg-white p-6 shadow-pop"
          >
            <button type="button" onClick={onClose} className="absolute end-4 top-4 text-ink-mute hover:text-ink" aria-label="Close">
              <X size={20} />
            </button>
            {title && <h3 className="mb-4 pe-8 font-display text-xl font-bold">{title}</h3>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Stagger helpers: ONE orchestrated entrance per page ----------
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } } };
