import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, CalendarClock, Phone, UserRound, Wallet, ReceiptText, XCircle, CheckCircle2, Truck, Hammer, PartyPopper, ArrowLeft, Hash } from "lucide-react";
import api from "../api/axios.js";
import Burst from "../components/Burst.jsx";
import ReceiptModal from "../components/ReceiptModal.jsx";
import StatusTimeline from "../components/StatusTimeline.jsx";
import { CategoryTile, ErrorBox, Modal, PaymentChip, SkeletonList, StatusChip } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import useSocketEvent from "../hooks/useSocketEvent.js";
import { apiError, dateTime, money, newIdempotencyKey } from "../utils/format.js";

// What a provider can do next, keyed by the current status
const NEXT_STEP = {
  Accepted: { status: "On the way", icon: Truck, key: "markOnTheWay" },
  "On the way": { status: "In progress", icon: Hammer, key: "markInProgress" },
  "In progress": { status: "Completed", icon: PartyPopper, key: "markCompleted" },
};

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelNote, setCancelNote] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [burst, setBurst] = useState(0);
  const payKey = useRef(null); // one Idempotency-Key per click on "Pay"; reused only on a network retry

  const load = useCallback(() => {
    api.get(`/bookings/${id}`).then((res) => setBooking(res.data.booking)).catch(() => setNotFound(true));
  }, [id]);
  useEffect(load, [load]);
  useSocketEvent("booking:status", (p) => String(p.bookingId) === id && load());

  const idOf = (v) => (v && v._id ? v._id : v);
  const isCustomer = user.role === "Customer";
  const isProvider = user.role === "Provider";
  const isAdmin = user.role === "Admin";
  const isMine = booking && idOf(booking.provider) === user.id;

  const changeStatus = async (status, note) => {
    setBusy(true); setError("");
    try {
      const res = await api.patch(`/bookings/${id}/status`, { status, note });
      setBooking(res.data.booking);
      setCancelOpen(false);
      if (status === "Completed") setBurst((n) => n + 1);
      toast.success(t(`st_${status}`), res.data.booking.trackingNumber);
    } catch (err) {
      setError(apiError(err, t("somethingWrong")));
      setCancelOpen(false);
      load();
    } finally { setBusy(false); }
  };

  const pay = async () => {
    setBusy(true); setError("");
    payKey.current = payKey.current || newIdempotencyKey();
    try {
      const res = await api.post(`/wallet/pay/${id}`, {}, { headers: { "Idempotency-Key": payKey.current } });
      payKey.current = null;
      setReceipt(res.data.receipt);
      setBooking((b) => ({ ...b, paymentStatus: "paid" }));
      setBurst((n) => n + 1);
      toast.success(t("paymentDone"), res.data.receipt.receiptNumber);
      setReceiptOpen(true);
    } catch (err) {
      // A real server answer means the action is finished (success or refusal): next click is a NEW action.
      // No answer (network drop) keeps the same key so a retry can never charge twice.
      if (err.response) payKey.current = null;
      setError(apiError(err, t("somethingWrong")));
    } finally { setBusy(false); }
  };

  if (notFound) return <div className="card text-center">{t("bookingNotFound")} <Link to="/dashboard" className="font-bold text-brand-600">{t("backHome")}</Link></div>;
  if (!booking) return <SkeletonList rows={2} height="h-48" />;

  const cat = booking.category;
  const final = ["Completed", "Cancelled"].includes(booking.status);
  const canPay = isCustomer && booking.paymentStatus === "unpaid" && booking.status !== "Cancelled";
  const customerCanCancel = isCustomer && ["Requested", "Accepted"].includes(booking.status);
  const providerCanCancel = isProvider && isMine && ["Accepted", "On the way"].includes(booking.status);
  const adminCanCancel = isAdmin && !final;
  const canCancel = customerCanCancel || providerCanCancel || adminCanCancel;
  const canAccept = isProvider && booking.status === "Requested" && !booking.provider;
  const next = isProvider && isMine ? NEXT_STEP[booking.status] : null;
  const backTo = isProvider ? "/provider/jobs" : isAdmin ? "/admin/bookings" : "/bookings";

  return (
    <div>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t("back")}
      </Link>

      {/* Header card */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card relative mb-6 flex flex-wrap items-center gap-5 !p-6">
        {burst > 0 && <Burst key={burst} />}
        <CategoryTile slug={cat?.slug} size={68} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-extrabold">{cat?.name?.[lang]}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <StatusChip status={booking.status} />
            <PaymentChip status={booking.paymentStatus} />
            <span className="chip bg-brand-50 text-ink-soft"><Hash size={12} />{booking.trackingNumber}</span>
          </div>
        </div>
        <p className="font-display text-4xl font-extrabold text-brand-700">{money(booking.price, lang)}</p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Tracker */}
        <section className="card !p-6">
          <h2 className="mb-5 font-display text-xl font-bold">{t("tracking")}</h2>
          <StatusTimeline booking={booking} />
        </section>

        <div className="space-y-6">
          {/* Details */}
          <section className="card !p-6">
            <h2 className="mb-4 font-display text-xl font-bold">{t("details")}</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3"><CalendarClock size={18} className="mt-0.5 shrink-0 text-brand-500" /><span>{dateTime(booking.scheduledAt, lang)}</span></li>
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-rose-500" /><span>{booking.address}, {booking.area}</span></li>
              {booking.description && <li className="rounded-2xl bg-brand-50/70 p-3 text-ink-soft">{booking.description}</li>}
              {booking.customer && !isCustomer && (
                <li className="flex gap-3"><UserRound size={18} className="mt-0.5 shrink-0 text-peach-500" /><span>{booking.customer.name}{booking.customer.phone && <> · <a className="font-semibold text-brand-600" href={`tel:${booking.customer.phone}`}>{booking.customer.phone}</a></>}</span></li>
              )}
              {booking.provider ? (
                !isProvider && <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-mint-500" /><span>{booking.provider.name}{booking.provider.phone && <> · <a className="font-semibold text-brand-600" href={`tel:${booking.provider.phone}`}>{booking.provider.phone}</a></>}</span></li>
              ) : (
                <li className="text-ink-mute">{t("waitingProvider")}</li>
              )}
            </ul>
          </section>

          {/* Actions */}
          <section className="card !p-6">
            <ErrorBox message={error} />
            <div className="flex flex-wrap gap-3">
              {canPay && <button type="button" disabled={busy} onClick={pay} className="btn-primary flex-1"><Wallet size={18} />{t("payNow")} · {money(booking.price, lang)}</button>}
              {booking.paymentStatus === "paid" && <button type="button" onClick={() => setReceiptOpen(true)} className="btn-mint flex-1"><ReceiptText size={18} />{t("viewReceipt")}</button>}
              {canAccept && <button type="button" disabled={busy} onClick={() => changeStatus("Accepted")} className="btn-primary flex-1"><CheckCircle2 size={18} />{t("acceptJob")}</button>}
              {next && <button type="button" disabled={busy} onClick={() => changeStatus(next.status)} className="btn-primary flex-1"><next.icon size={18} />{t(next.key)}</button>}
              {canCancel && <button type="button" disabled={busy} onClick={() => setCancelOpen(true)} className="btn-danger"><XCircle size={18} />{t("cancelBooking")}</button>}
            </div>
            {!canPay && !canCancel && !canAccept && !next && booking.paymentStatus !== "paid" && <p className="text-sm text-ink-mute">{t("noActions")}</p>}
          </section>
        </div>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title={t("cancelBooking")}>
        <p className="mb-3 text-sm text-ink-soft">{booking.paymentStatus === "paid" ? t("cancelRefundHint") : t("cancelConfirm")}</p>
        <textarea rows={3} className="input mb-4 resize-none" placeholder={t("cancelReason")} value={cancelNote} onChange={(e) => setCancelNote(e.target.value)} />
        <div className="flex gap-3">
          <button type="button" className="btn-ghost flex-1" onClick={() => setCancelOpen(false)}>{t("keepBooking")}</button>
          <button type="button" disabled={busy} className="btn bg-rose-500 text-white hover:bg-rose-600 flex-1" onClick={() => changeStatus("Cancelled", cancelNote || undefined)}>{t("yesCancel")}</button>
        </div>
      </Modal>

      <ReceiptModal bookingId={id} open={receiptOpen} onClose={() => setReceiptOpen(false)} preloaded={receipt} />
    </div>
  );
}
