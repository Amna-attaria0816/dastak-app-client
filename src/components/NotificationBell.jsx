import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useNotifications } from "../context/NotificationContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { dateTime } from "../utils/format.js";

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Close the dropdown when the user clicks anywhere outside it
  useEffect(() => {
    const onClickOutside = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="relative" ref={boxRef}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="btn-ghost relative !p-2.5" aria-label={t("notifications")}>
        <Bell size={18} className={unreadCount > 0 ? "origin-top animate-knock" : ""} />
        {unreadCount > 0 && (
          <motion.span
            key={unreadCount}
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            className="absolute -end-1 -top-1 grid min-w-[20px] place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white shadow-pop"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute end-0 z-50 mt-3 w-[min(92vw,22rem)] origin-top-right overflow-hidden rounded-3xl border border-white bg-white shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-brand-50 px-4 py-3">
              <span className="font-display font-bold">{t("notifications")}</span>
              {unreadCount > 0 && (
                <button type="button" onClick={markAllRead} className="text-xs font-semibold text-brand-600 hover:underline">
                  {t("markAllRead")}
                </button>
              )}
            </div>
            <ul className="max-h-80 overflow-y-auto">
              {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-mute">{t("noNotifications")}</li>}
              {notifications.slice(0, 6).map((n) => (
                <li
                  key={n._id}
                  onClick={() => markAsRead(n._id)}
                  className={`cursor-pointer border-b border-brand-50/70 px-4 py-3 text-sm transition hover:bg-brand-50 ${n.read ? "" : "bg-brand-50/60"}`}
                >
                  <p className="flex items-center gap-2 font-semibold">
                    {!n.read && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                    {n.title}
                  </p>
                  <p className="text-ink-soft">{n.message}</p>
                  <p className="mt-1 text-xs text-ink-mute">{dateTime(n.createdAt, lang)}</p>
                </li>
              ))}
            </ul>
            <Link to="/notifications" onClick={() => setOpen(false)} className="block px-4 py-3 text-center text-sm font-semibold text-brand-600 hover:bg-brand-50">
              {t("viewAll")}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
