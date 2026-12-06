import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, FileText, MapPin, Mail, Phone, Inbox } from "lucide-react";
import api from "../../api/axios.js";
import { CategoryTile, EmptyState, ErrorBox, Modal, PageHeader, SkeletonList } from "../../components/ui.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { apiError, dateOnly } from "../../utils/format.js";

const FILTERS = ["pending", "approved", "rejected", ""];
const TONE = { pending: "bg-peach-300/40 text-peach-500", approved: "bg-mint-300/50 text-emerald-700", rejected: "bg-rose-500/15 text-rose-600" };

export default function AdminApplications() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/providers/applications", { params: { status: status || undefined } })
      .then((res) => setItems(res.data.applications)).catch(() => setItems([]));
  }, [status]);
  useEffect(() => { setItems(null); load(); }, [load]);

  const review = async (app, decision, why) => {
    setBusyId(app._id); setError("");
    try {
      await api.patch(`/providers/${app._id}/review`, { decision, reason: why });
      toast.success(decision === "approve" ? t("approved") : t("rejected"), app.user?.name);
      setRejecting(null); setReason("");
      load();
    } catch (err) {
      setError(apiError(err, t("somethingWrong")));
      load(); // the application may already have been reviewed by another admin
    } finally { setBusyId(null); }
  };

  return (
    <div>
      <PageHeader title={t("applications")} subtitle={t("applicationsSubtitle")} />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f || "all"} type="button" onClick={() => setStatus(f)} className="relative rounded-full px-4 py-2 text-sm font-semibold">
            {status === f && <motion.span layoutId="app-filter" className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-500 to-rose-500 shadow-glow" />}
            <span className={`relative ${status === f ? "text-white" : "text-ink-soft"}`}>{f ? t(f) : t("all")}</span>
          </button>
        ))}
      </div>
      <ErrorBox message={error} />

      {items === null ? <SkeletonList rows={2} height="h-44" /> : items.length === 0 ? (
        <EmptyState icon={Inbox} title={t("noApplications")} hint={t("noApplicationsHint")} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <AnimatePresence>
            {items.map((app) => (
              <motion.article key={app._id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="card !p-5">
                <div className="flex items-start gap-3">
                  <CategoryTile slug={app.category?.slug} size={46} />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold">{app.user?.name}</p>
                    <p className="text-sm text-ink-soft">{app.category?.name?.[lang]}</p>
                  </div>
                  <span className={`chip ${TONE[app.status]}`}>{t(app.status)}</span>
                </div>
                <ul className="mt-3 space-y-1 text-xs text-ink-soft">
                  <li className="flex items-center gap-2"><Mail size={13} />{app.user?.email}</li>
                  {app.user?.phone && <li className="flex items-center gap-2"><Phone size={13} />{app.user.phone}</li>}
                  <li className="flex items-center gap-2"><MapPin size={13} />{app.areas?.join(", ")}</li>
                  <li className="text-ink-mute">{dateOnly(app.createdAt, lang)}</li>
                </ul>
                {app.bio && <p className="mt-3 rounded-2xl bg-brand-50/70 p-3 text-sm text-ink-soft">{app.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {app.documents?.map((d, i) => (
                    <a key={i} href={d.url} target="_blank" rel="noreferrer" className="chip bg-white text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"><FileText size={13} />{d.label}</a>
                  ))}
                </div>
                {app.status === "rejected" && app.rejectionReason && <p className="mt-3 text-xs text-rose-600">{app.rejectionReason}</p>}
                {app.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button type="button" disabled={busyId === app._id} onClick={() => review(app, "approve")} className="btn-mint flex-1"><Check size={18} />{t("approve")}</button>
                    <button type="button" disabled={busyId === app._id} onClick={() => setRejecting(app)} className="btn-danger flex-1"><X size={18} />{t("reject")}</button>
                  </div>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title={t("rejectTitle")}>
        <p className="mb-3 text-sm text-ink-soft">{rejecting?.user?.name}</p>
        <textarea rows={3} className="input mb-4 resize-none" placeholder={t("rejectReason")} value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="button" disabled={!reason.trim() || busyId} onClick={() => review(rejecting, "reject", reason.trim())} className="btn w-full bg-rose-500 text-white hover:bg-rose-600"><X size={18} />{t("reject")}</button>
      </Modal>
    </div>
  );
}
