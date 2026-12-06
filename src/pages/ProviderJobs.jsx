import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Radar, ShieldAlert } from "lucide-react";
import api from "../api/axios.js";
import BookingCard from "../components/BookingCard.jsx";
import { EmptyState, PageHeader, SkeletonList, stagger } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import useSocketEvent from "../hooks/useSocketEvent.js";

export default function ProviderJobs() {
  const { t } = useLanguage();
  const [tab, setTab] = useState("open");
  const [open, setOpen] = useState(null);
  const [mine, setMine] = useState(null);
  const [blocked, setBlocked] = useState(false); // 403 = not a verified provider yet

  const load = useCallback(() => {
    api.get("/bookings/available").then((res) => { setOpen(res.data.bookings); setBlocked(false); }).catch((err) => { setOpen([]); if (err.response?.status === 403) setBlocked(true); });
    api.get("/bookings", { params: { limit: 100 } }).then((res) => setMine(res.data.bookings)).catch(() => setMine([]));
  }, []);
  useEffect(load, [load]);

  // New job alert or a status change: refresh both lists without a page reload
  useSocketEvent("notification:new", (n) => ["job_alert", "booking_status"].includes(n.type) && load());
  useSocketEvent("booking:status", load);

  if (blocked) {
    return (
      <div>
        <PageHeader title={t("jobs")} />
        <EmptyState icon={ShieldAlert} title={t("notVerifiedYet")} hint={t("notVerifiedHint")} action={<Link to="/provider/apply" className="btn-primary">{t("verification")}</Link>} />
      </div>
    );
  }

  const list = tab === "open" ? open : mine;
  const tabs = [
    { key: "open", label: t("openJobs"), count: open?.length },
    { key: "mine", label: t("myJobs"), count: mine?.length },
  ];

  return (
    <div>
      <PageHeader title={t("jobs")} subtitle={t("jobsSubtitle")} />

      <div className="mb-5 inline-flex rounded-full border border-white bg-white/70 p-1 shadow-soft backdrop-blur">
        {tabs.map((x) => (
          <button key={x.key} type="button" onClick={() => setTab(x.key)} className="relative rounded-full px-5 py-2 text-sm font-semibold">
            {tab === x.key && <motion.span layoutId="job-tab" className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-500 to-rose-500 shadow-glow" />}
            <span className={`relative ${tab === x.key ? "text-white" : "text-ink-soft"}`}>{x.label}{x.count != null && ` (${x.count})`}</span>
          </button>
        ))}
      </div>

      {tab === "open" && open && open.length > 0 && (
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-mint-500" /></span>
          {t("liveJobs")}
        </p>
      )}

      {list === null ? (
        <SkeletonList />
      ) : list.length === 0 ? (
        <EmptyState icon={tab === "open" ? Radar : Briefcase} title={tab === "open" ? t("noOpenJobs") : t("noMyJobs")} hint={tab === "open" ? t("noOpenJobsHint") : t("noMyJobsHint")} />
      ) : (
        <motion.div key={tab} variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {list.map((b) => <BookingCard key={b._id} booking={b} showParty="customer" />)}
        </motion.div>
      )}
    </div>
  );
}
