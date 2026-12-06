import { motion } from "framer-motion";
import { BellOff, CheckCheck } from "lucide-react";
import { useNotifications } from "../context/NotificationContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { PageHeader, EmptyState, stagger, rise } from "../components/ui.jsx";
import { dateTime } from "../utils/format.js";

// Full notification list. Clicking an unread item marks it as read in the database.
export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const { t, lang } = useLanguage();

  return (
    <div>
      <PageHeader
        title={t("notifications")}
        action={
          unreadCount > 0 && (
            <button type="button" onClick={markAllRead} className="btn-primary">
              <CheckCheck size={18} />
              {t("markAllRead")}
            </button>
          )
        }
      />

      {notifications.length === 0 ? (
        <EmptyState icon={BellOff} title={t("noNotifications")} hint={t("noNotificationsHint")} />
      ) : (
        <motion.ul variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {notifications.map((n) => (
            <motion.li
              key={n._id}
              variants={rise}
              onClick={() => markAsRead(n._id)}
              className={`card cursor-pointer transition hover:-translate-y-0.5 ${n.read ? "" : "!border-brand-200 !bg-brand-50/80"}`}
            >
              <p className="flex items-center gap-2 font-bold">
                {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />}
                {n.title}
              </p>
              <p className="text-sm text-ink-soft">{n.message}</p>
              <p className="mt-1 text-xs text-ink-mute">{dateTime(n.createdAt, lang)}</p>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
