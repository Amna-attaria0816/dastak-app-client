import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Wallet, CalendarPlus, Briefcase, ShieldCheck, ClipboardList, Users, FileCheck2, TrendingUp, ArrowRight, CheckCircle2, Clock3 } from "lucide-react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import useSocketEvent from "../hooks/useSocketEvent.js";
import BookingCard from "../components/BookingCard.jsx";
import { CountUp, EmptyState, SkeletonList, stagger, rise } from "../components/ui.jsx";
import { money } from "../utils/format.js";

// A big gradient welcome card shared by every role
function Hero({ title, subtitle, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-500 to-rose-500 p-7 text-white shadow-glow sm:p-9"
    >
      <span className="absolute -end-10 -top-16 h-56 w-56 animate-blob bg-white/15" />
      <span className="absolute -bottom-20 start-1/3 h-48 w-48 animate-blob bg-peach-300/30" style={{ animationDelay: "-6s" }} />
      <div className="relative">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-lg text-white/85">{subtitle}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </motion.section>
  );
}

const whiteBtn = "btn bg-white text-brand-700 shadow-soft hover:-translate-y-0.5 hover:shadow-pop";

function StatCard({ icon: Icon, label, children, tone = "from-brand-400 to-brand-600" }) {
  return (
    <motion.div variants={rise} className="card flex items-center gap-4">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-soft ${tone}`}>
        <Icon size={22} />
      </span>
      <div>
        <p className="text-xs font-semibold text-ink-soft">{label}</p>
        <p className="font-display text-2xl font-extrabold">{children}</p>
      </div>
    </motion.div>
  );
}

// ---------------- Customer ----------------
function CustomerHome() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [balance, setBalance] = useState(null);
  const [bookings, setBookings] = useState(null);

  const load = useCallback(() => {
    api.get("/wallet").then((res) => setBalance(res.data.balance)).catch(() => setBalance(0));
    api.get("/bookings", { params: { limit: 4 } }).then((res) => setBookings(res.data.bookings)).catch(() => setBookings([]));
  }, []);
  useEffect(load, [load]);
  useSocketEvent("booking:status", load);

  return (
    <>
      <Hero title={`${t("welcome")}, ${user.name.split(" ")[0]}`} subtitle={t("customerHeroText")}>
        <Link to="/book" className={whiteBtn}><CalendarPlus size={18} />{t("bookService")}</Link>
        <Link to="/wallet" className="btn border border-white/40 text-white hover:bg-white/15"><Wallet size={18} />{t("topUp")}</Link>
      </Hero>

      <motion.div variants={stagger} initial="hidden" animate="show" className="mb-8 grid gap-4 sm:grid-cols-2">
        <StatCard icon={Wallet} label={t("walletBalance")} tone="from-brand-400 to-brand-600">
          {balance === null ? "..." : <CountUp value={balance} format={(n) => money(n, lang)} />}
        </StatCard>
        <StatCard icon={ClipboardList} label={t("totalBookings")} tone="from-rose-400 to-rose-600">
          {bookings === null ? "..." : <CountUp value={bookings.length} />}
        </StatCard>
      </motion.div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{t("recentBookings")}</h2>
        <Link to="/bookings" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">{t("viewAll")}<ArrowRight size={16} className="rtl:rotate-180" /></Link>
      </div>
      {bookings === null ? (
        <SkeletonList />
      ) : bookings.length === 0 ? (
        <EmptyState icon={CalendarPlus} title={t("noBookings")} hint={t("noBookingsHint")} action={<Link to="/book" className="btn-primary">{t("bookService")}</Link>} />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {bookings.map((b) => <BookingCard key={b._id} booking={b} />)}
        </motion.div>
      )}
    </>
  );
}

// ---------------- Provider ----------------
function ProviderHome() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [status, setStatus] = useState(null);
  const [stats, setStats] = useState(null);

  const load = useCallback(() => {
    api.get("/providers/me")
      .then((res) => {
        setStatus(res.data.profile.status);
        if (res.data.profile.status === "approved") {
          Promise.all([api.get("/bookings/available"), api.get("/bookings", { params: { limit: 100 } })]).then(([open, mine]) => {
            const list = mine.data.bookings;
            setStats({
              open: open.data.bookings.length,
              active: list.filter((b) => ["Accepted", "On the way", "In progress"].includes(b.status)).length,
              done: list.filter((b) => b.status === "Completed").length,
              earned: list.filter((b) => b.status === "Completed" && b.paymentStatus === "paid").reduce((sum, b) => sum + b.price, 0),
            });
          });
        }
      })
      .catch(() => setStatus("none")); // 404 = no application yet
  }, []);
  useEffect(load, [load]);
  useSocketEvent("booking:status", load);
  useSocketEvent("notification:new", load);

  const label = { none: t("notApplied"), pending: t("pending"), approved: t("approved"), rejected: t("rejected") };
  const needsApply = status === "none" || status === "rejected";

  return (
    <>
      <Hero title={`${t("welcome")}, ${user.name.split(" ")[0]}`} subtitle={t("providerHeroText")}>
        {status === "approved" ? (
          <Link to="/provider/jobs" className={whiteBtn}><Briefcase size={18} />{t("findJobs")}</Link>
        ) : needsApply ? (
          <Link to="/provider/apply" className={whiteBtn}><ShieldCheck size={18} />{t("applyNow")}</Link>
        ) : null}
        <span className="chip bg-white/20 text-white"><ShieldCheck size={14} />{status ? label[status] : "..."}</span>
      </Hero>

      {stats && (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Briefcase} label={t("openJobs")} tone="from-brand-400 to-brand-600"><CountUp value={stats.open} /></StatCard>
          <StatCard icon={Clock3} label={t("activeJobs")} tone="from-peach-400 to-rose-500"><CountUp value={stats.active} /></StatCard>
          <StatCard icon={CheckCircle2} label={t("completedJobs")} tone="from-mint-400 to-mint-500"><CountUp value={stats.done} /></StatCard>
          <StatCard icon={TrendingUp} label={t("earnings")} tone="from-rose-400 to-rose-600"><CountUp value={stats.earned} format={(n) => money(n, lang)} /></StatCard>
        </motion.div>
      )}
      {status === "pending" && <EmptyState icon={Clock3} title={t("pending")} hint={t("pendingHint")} />}
    </>
  );
}

// ---------------- Admin ----------------
function AdminHome() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/admin/stats").then((res) => setStats(res.data)).catch(() => setStats(false)); }, []);

  return (
    <>
      <Hero title={`${t("welcome")}, ${user.name.split(" ")[0]}`} subtitle={t("adminHeroText")}>
        <Link to="/admin" className={whiteBtn}><TrendingUp size={18} />{t("overview")}</Link>
        <Link to="/admin/applications" className="btn border border-white/40 text-white hover:bg-white/15"><FileCheck2 size={18} />{t("applications")}</Link>
      </Hero>
      {stats && (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ClipboardList} label={t("totalBookings")} tone="from-brand-400 to-brand-600"><CountUp value={stats.totals.totalBookings} /></StatCard>
          <StatCard icon={TrendingUp} label={t("revenue")} tone="from-mint-400 to-mint-500"><CountUp value={stats.totals.revenue} format={(n) => money(n, lang)} /></StatCard>
          <StatCard icon={FileCheck2} label={t("pendingApplications")} tone="from-peach-400 to-rose-500"><CountUp value={stats.providers.pending || 0} /></StatCard>
          <StatCard icon={Users} label={t("users")} tone="from-rose-400 to-rose-600"><CountUp value={Object.values(stats.users).reduce((a, b) => a + b, 0)} /></StatCard>
        </motion.div>
      )}
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === "Customer") return <CustomerHome />;
  if (user.role === "Provider") return <ProviderHome />;
  return <AdminHome />;
}
