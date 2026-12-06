import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext.jsx";

const PALETTE = ["#7C5CFF", "#FF5C93", "#FFB088", "#27CFA9", "#38BDF8", "#94A3B8"];

// Smooth area line chart drawn with plain SVG. The line "draws itself" when it appears.
export function RevenueChart({ data, format }) {
  const { t } = useLanguage();
  if (!data.length) return <p className="py-10 text-center text-sm text-ink-mute">{t("noData")}</p>;

  const W = 640, H = 220, P = 28;
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const x = (i) => P + (data.length === 1 ? (W - 2 * P) / 2 : (i * (W - 2 * P)) / (data.length - 1));
  const y = (v) => H - P - (v / max) * (H - 2 * P);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.revenue)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${H - P} L${x(0)},${H - P} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t("revenueByDay")}>
      <defs>
        <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7C5CFF" stopOpacity=".35" />
          <stop offset="1" stopColor="#7C5CFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rev-line" x1="0" x2="1">
          <stop offset="0" stopColor="#7C5CFF" />
          <stop offset="1" stopColor="#FF5C93" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} stroke="#E6DEFF" strokeDasharray="4 6" />
          <text x={P} y={y(max * f) - 5} fontSize="10" fill="#8F82A8">{format(Math.round(max * f))}</text>
        </g>
      ))}
      <motion.path d={area} fill="url(#rev-fill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} />
      <motion.path d={line} fill="none" stroke="url(#rev-line)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeInOut" }} />
      {data.map((d, i) => (
        <motion.circle key={d.date} cx={x(i)} cy={y(d.revenue)} r="5" fill="#fff" stroke="#FF5C93" strokeWidth="3" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.05 }}>
          <title>{`${d.date}: ${format(d.revenue)}`}</title>
        </motion.circle>
      ))}
      {data.map((d, i) => (data.length <= 8 || i % Math.ceil(data.length / 8) === 0) && (
        <text key={`l${d.date}`} x={x(i)} y={H - 6} fontSize="10" textAnchor="middle" fill="#8F82A8">{d.date.slice(5)}</text>
      ))}
    </svg>
  );
}

// Donut of booking statuses with a legend
export function StatusDonut({ counts, labels }) {
  const entries = Object.entries(counts);
  const total = entries.reduce((s, [, n]) => s + n, 0);
  const R = 52, C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 140 140" className="h-40 w-40 -rotate-90">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#F3EFFF" strokeWidth="18" />
        {total > 0 && entries.map(([status, n], i) => {
          const len = (n / total) * C;
          const el = (
            <motion.circle key={status} cx="70" cy="70" r={R} fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="18"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
              initial={{ strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${len} ${C - len}` }} transition={{ duration: 0.9, delay: i * 0.1 }} />
          );
          offset += len;
          return el;
        })}
        <text x="70" y="76" textAnchor="middle" className="rotate-90 origin-center fill-ink font-display text-2xl font-extrabold" style={{ transformBox: "fill-box" }}>{total}</text>
      </svg>
      <ul className="space-y-1.5 text-sm">
        {entries.map(([status, n], i) => (
          <li key={status} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
            <span className="text-ink-soft">{labels[status]}</span>
            <span className="ms-auto ps-4 font-bold">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Horizontal bars that grow in
export function BarList({ rows, valueKey = "count", format = (n) => n }) {
  const max = Math.max(...rows.map((r) => r[valueKey]), 1);
  const { t } = useLanguage();
  if (!rows.length) return <p className="py-6 text-center text-sm text-ink-mute">{t("noData")}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{r.label}</span><span className="text-ink-soft">{format(r[valueKey])}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
            <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${PALETTE[i % PALETTE.length]}, #FF5C93)` }} initial={{ width: 0 }} animate={{ width: `${(r[valueKey] / max) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.08 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
