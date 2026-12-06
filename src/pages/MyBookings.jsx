import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarPlus } from "lucide-react";
import api from "../api/axios.js";
import BookingCard from "../components/BookingCard.jsx";
import { EmptyState, PageHeader, SkeletonList, stagger } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import useSocketEvent from "../hooks/useSocketEvent.js";

const FILTERS = ["", "Requested", "Accepted", "On the way", "In progress", "Completed", "Cancelled"];

export default function MyBookings() {
  const { t } = useLanguage();
  const [status, setStatus] = useState("");
  const [bookings, setBookings] = useState(null);

  const load = useCallback(() => {
    api.get("/bookings", { params: { status: status || undefined, limit: 50 } })
      .then((res) => setBookings(res.data.bookings))
      .catch(() => setBookings([]));
  }, [status]);

  useEffect(() => { setBookings(null); load(); }, [load]);
  useSocketEvent("booking:status", load); // a provider moved a booking: the list updates by itself

  return (
    <div>
      <PageHeader title={t("myBookings")} action={<Link to="/book" className="btn-primary"><CalendarPlus size={18} />{t("bookService")}</Link>} />

      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-2">
        {FILTERS.map((f) => (
          <button key={f || "all"} type="button" onClick={() => setStatus(f)} className="relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold">
            {status === f && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-500 to-rose-500 shadow-glow" />}
            <span className={`relative ${status === f ? "text-white" : "text-ink-soft"}`}>{f ? t(`st_${f}`) : t("all")}</span>
          </button>
        ))}
      </div>

      {bookings === null ? (
        <SkeletonList />
      ) : bookings.length === 0 ? (
        <EmptyState icon={CalendarPlus} title={t("noBookings")} hint={t("noBookingsHint")} action={<Link to="/book" className="btn-primary">{t("bookService")}</Link>} />
      ) : (
        <motion.div key={status} variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {bookings.map((b) => <BookingCard key={b._id} booking={b} showParty="provider" />)}
        </motion.div>
      )}
    </div>
  );
}
