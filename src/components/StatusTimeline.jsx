import { motion } from "framer-motion";
import { Check, XCircle, ClipboardPen, UserCheck, Truck, Hammer, PartyPopper } from "lucide-react";
import { useLanguage } from "../context/LanguageContext.jsx";
import { STATUS_FLOW, dateTime } from "../utils/format.js";

const STEP_ICON = { Requested: ClipboardPen, Accepted: UserCheck, "On the way": Truck, "In progress": Hammer, Completed: PartyPopper };

// Delivery-style tracker: a progress line fills up to the current status, and every
// step shows the time it happened (taken from the append-only status history).
export default function StatusTimeline({ booking }) {
  const { t, lang } = useLanguage();
  const cancelled = booking.status === "Cancelled";
  const currentIndex = STATUS_FLOW.indexOf(booking.status);
  const when = Object.fromEntries(booking.statusHistory.map((h) => [h.status, h]));

  if (cancelled) {
    return (
      <div className="space-y-3">
        {booking.statusHistory.map((h, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <span className={`grid h-9 w-9 place-items-center rounded-2xl ${h.status === "Cancelled" ? "bg-rose-500/15 text-rose-600" : "bg-mint-300/50 text-emerald-700"}`}>
              {h.status === "Cancelled" ? <XCircle size={18} /> : <Check size={18} />}
            </span>
            <div>
              <p className="font-bold">{t(`st_${h.status}`)}</p>
              <p className="text-xs text-ink-mute">{dateTime(h.at, lang)}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ol className="relative space-y-6">
      {/* Background line + animated fill */}
      <span className="absolute start-[18px] top-5 h-[calc(100%-2.5rem)] w-1 rounded-full bg-brand-100" />
      <motion.span
        className="absolute start-[18px] top-5 w-1 rounded-full bg-gradient-to-b from-brand-500 to-rose-500"
        initial={{ height: 0 }}
        animate={{ height: `${(Math.max(currentIndex, 0) / (STATUS_FLOW.length - 1)) * 100 * 0.88}%` }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      {STATUS_FLOW.map((status, index) => {
        const done = index <= currentIndex;
        const active = index === currentIndex;
        const Icon = STEP_ICON[status];
        const entry = when[status];
        return (
          <li key={status} className="relative flex items-center gap-4">
            <span className="relative">
              {active && booking.status !== "Completed" && <span className="absolute inset-0 animate-ripple rounded-2xl bg-brand-500/50" />}
              <motion.span
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.12, type: "spring", stiffness: 300 }}
                className={`relative grid h-9 w-9 place-items-center rounded-2xl ${done ? "bg-gradient-to-br from-brand-500 to-rose-500 text-white shadow-glow" : "bg-white text-ink-mute ring-1 ring-brand-100"}`}
              >
                {done && !active ? <Check size={18} /> : <Icon size={17} />}
              </motion.span>
            </span>
            <div>
              <p className={`text-sm font-bold ${done ? "text-ink" : "text-ink-mute"}`}>{t(`st_${status}`)}</p>
              <p className="text-xs text-ink-mute">{entry ? dateTime(entry.at, lang) : t(`hint_${status}`)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
