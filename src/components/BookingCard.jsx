import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarClock, MapPin, ChevronRight } from "lucide-react";
import { CategoryTile, StatusChip, PaymentChip, rise } from "./ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { dateTime, money } from "../utils/format.js";

// One booking as a tappable card. Used in customer, provider and dashboard lists.
export default function BookingCard({ booking, showParty }) {
  const { lang, t } = useLanguage();
  const cat = booking.category;
  const party = showParty === "customer" ? booking.customer : booking.provider;

  return (
    <motion.div variants={rise} layout>
      <Link to={`/bookings/${booking._id}`} className="card group flex items-center gap-4 transition hover:-translate-y-1 hover:shadow-pop">
        <CategoryTile slug={cat?.slug} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-lg font-bold">{cat?.name?.[lang]}</p>
            <StatusChip status={booking.status} />
            <PaymentChip status={booking.paymentStatus} />
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-ink-soft">
            <span className="flex items-center gap-1"><CalendarClock size={13} />{dateTime(booking.scheduledAt, lang)}</span>
            <span className="flex items-center gap-1"><MapPin size={13} />{booking.area}</span>
            {party && <span>{party.name}</span>}
          </p>
          <p className="mt-0.5 text-xs text-ink-mute">{booking.trackingNumber}</p>
        </div>
        <div className="text-end">
          <p className="font-display text-lg font-extrabold text-brand-700">{money(booking.price, lang)}</p>
          <ChevronRight size={18} className="ms-auto text-ink-mute transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-label={t("details")} />
        </div>
      </Link>
    </motion.div>
  );
}
