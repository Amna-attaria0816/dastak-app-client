import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, TrendingUp, BadgeCheck, RotateCcw } from "lucide-react";
import api from "../../api/axios.js";
import { BarList, RevenueChart, StatusDonut } from "../../components/charts.jsx";
import { CountUp, PageHeader, SkeletonList, stagger, rise } from "../../components/ui.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { money } from "../../utils/format.js";

export default function AdminOverview() {
  const { t, lang } = useLanguage();
  const [range, setRange] = useState({ from: "", to: "" });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    setStats(null);
    api.get("/admin/stats", { params: { from: range.from || undefined, to: range.to || undefined } })
      .then((res) => setStats(res.data)).catch(() => setStats(false));
  }, [range]);

  const fmt = (n) => money(n, lang);
  const statusLabels = Object.fromEntries(Object.keys(stats?.byStatus || {}).map((s) => [s, t(`st_${s}`)]));

  const cards = stats && [
    { icon: ClipboardList, label: t("totalBookings"), value: stats.totals.totalBookings, tone: "from-brand-400 to-brand-600" },
    { icon: TrendingUp, label: t("revenue"), value: stats.totals.revenue, format: fmt, tone: "from-mint-400 to-mint-500" },
    { icon: BadgeCheck, label: t("paidBookings"), value: stats.totals.paidBookings, tone: "from-peach-400 to-rose-500" },
    { icon: RotateCcw, label: t("refunded"), value: stats.totals.refundedBookings, tone: "from-rose-400 to-rose-600" },
  ];

  return (
    <div>
      <PageHeader
        title={t("overview")}
        subtitle={t("overviewSubtitle")}
        action={
          <div className="flex items-center gap-2">
            <input type="date" className="input !w-auto" value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} aria-label={t("from")} />
            <span className="text-ink-mute">→</span>
            <input type="date" className="input !w-auto" value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} aria-label={t("to")} />
          </div>
        }
      />

      {stats === null && <SkeletonList rows={3} height="h-40" />}
      {stats === false && <p className="card text-center text-rose-600">{t("somethingWrong")}</p>}

      {stats && (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ icon: Icon, label, value, format, tone }) => (
              <motion.div key={label} variants={rise} className="card flex items-center gap-4">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-soft ${tone}`}><Icon size={22} /></span>
                <div><p className="text-xs font-semibold text-ink-soft">{label}</p><p className="font-display text-2xl font-extrabold"><CountUp value={value} format={format} /></p></div>
              </motion.div>
            ))}
          </div>

          <motion.section variants={rise} className="card !p-6">
            <h2 className="mb-3 font-display text-xl font-bold">{t("revenueByDay")}</h2>
            <RevenueChart data={stats.revenueByDay} format={fmt} />
          </motion.section>

          <div className="grid gap-6 lg:grid-cols-2">
            <motion.section variants={rise} className="card !p-6">
              <h2 className="mb-4 font-display text-xl font-bold">{t("bookingsByStatus")}</h2>
              <StatusDonut counts={stats.byStatus} labels={statusLabels} />
            </motion.section>
            <motion.section variants={rise} className="card !p-6">
              <h2 className="mb-4 font-display text-xl font-bold">{t("bookingsByCategory")}</h2>
              <BarList rows={stats.byCategory.map((c) => ({ label: c.name[lang], count: c.count }))} />
            </motion.section>
            <motion.section variants={rise} className="card !p-6">
              <h2 className="mb-4 font-display text-xl font-bold">{t("bookingsByArea")}</h2>
              <BarList rows={stats.byArea.slice(0, 8).map((a) => ({ label: a.area, count: a.count }))} />
            </motion.section>
            <motion.section variants={rise} className="card !p-6">
              <h2 className="mb-4 font-display text-xl font-bold">{t("people")}</h2>
              <BarList rows={[
                ...Object.entries(stats.users).map(([role, count]) => ({ label: t(role.toLowerCase()), count })),
                ...Object.entries(stats.providers).map(([s, count]) => ({ label: `${t("provider")} · ${t(s)}`, count })),
              ]} />
            </motion.section>
          </div>
        </motion.div>
      )}
    </div>
  );
}
