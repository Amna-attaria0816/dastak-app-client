import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Clock3, FileUp, FileText, ShieldAlert, X, Send } from "lucide-react";
import api from "../api/axios.js";
import Field from "../components/Field.jsx";
import { CategoryTile, ErrorBox, PageHeader, SkeletonList } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { AREAS, apiError } from "../utils/format.js";

const MAX_FILES = 5;
const MAX_MB = 5;
const OK_TYPES = ["image/jpeg", "image/png", "application/pdf"];

// A provider sees ONE of: the application form, "waiting for review", "verified", or "rejected + reason + re-apply"
export default function ProviderApply() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = never applied
  const [categories, setCategories] = useState([]);
  const [reapply, setReapply] = useState(false);

  const [category, setCategory] = useState("");
  const [bio, setBio] = useState("");
  const [areas, setAreas] = useState([]);
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const load = useCallback(() => {
    api.get("/providers/me").then((res) => setProfile(res.data.profile)).catch(() => setProfile(null));
  }, []);
  useEffect(() => {
    load();
    api.get("/categories").then((res) => setCategories(res.data.categories)).catch(() => {});
  }, [load]);

  const addFiles = (list) => {
    const incoming = Array.from(list);
    const bad = incoming.find((f) => !OK_TYPES.includes(f.type) || f.size > MAX_MB * 1024 * 1024);
    if (bad) return setError(t("fileRule"));
    setError("");
    setFiles((current) => [...current, ...incoming].slice(0, MAX_FILES));
  };

  const toggleArea = (a) => setAreas((list) => (list.includes(a) ? list.filter((x) => x !== a) : [...list, a]));

  const submit = async (e) => {
    e.preventDefault();
    if (!category) return setError(t("pickCategory"));
    if (areas.length === 0) return setError(t("pickArea"));
    if (files.length === 0) return setError(t("uploadAtLeastOne"));
    setBusy(true); setError("");
    const body = new FormData();
    body.append("category", category);
    body.append("bio", bio);
    body.append("areas", areas.join(","));
    files.forEach((f) => body.append("documents", f));
    try {
      const res = await api.post("/providers/apply", body);
      toast.success(t("applicationSent"), t("pendingHint"));
      setProfile({ ...res.data.profile, category: categories.find((c) => c._id === category) });
      setReapply(false);
      load();
    } catch (err) {
      setError(apiError(err, t("somethingWrong")));
    } finally { setBusy(false); }
  };

  if (profile === undefined) return <SkeletonList rows={2} height="h-40" />;

  // ---- Status screens ----
  if (profile && !reapply) {
    const cat = profile.category;
    const screens = {
      pending: { icon: Clock3, tone: "from-peach-300 to-peach-500", title: t("pending"), text: t("pendingHint") },
      approved: { icon: BadgeCheck, tone: "from-mint-400 to-mint-500", title: t("approved"), text: t("approvedHint") },
      rejected: { icon: ShieldAlert, tone: "from-rose-400 to-rose-600", title: t("rejected"), text: profile.rejectionReason },
    }[profile.status];
    const Icon = screens.icon;
    return (
      <div>
        <PageHeader title={t("verification")} />
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="card mx-auto flex max-w-xl flex-col items-center !p-10 text-center">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15 }} className={`grid h-24 w-24 place-items-center rounded-[2rem] bg-gradient-to-br text-white shadow-pop ${screens.tone}`}>
            <Icon size={46} />
          </motion.span>
          <h2 className="mt-5 font-display text-3xl font-extrabold">{screens.title}</h2>
          <p className="mt-2 text-ink-soft">{screens.text}</p>
          {cat && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-brand-50/70 px-4 py-3">
              <CategoryTile slug={cat.slug} size={40} />
              <div className="text-start">
                <p className="font-bold">{cat.name?.[lang]}</p>
                <p className="text-xs text-ink-soft">{profile.areas?.join(" · ")}</p>
              </div>
            </div>
          )}
          {profile.status === "rejected" && <button type="button" onClick={() => setReapply(true)} className="btn-primary mt-6">{t("reapply")}</button>}
        </motion.div>
      </div>
    );
  }

  // ---- Application form ----
  return (
    <div>
      <PageHeader title={t("applyNow")} subtitle={t("applySubtitle")} />
      <form onSubmit={submit} className="card mx-auto max-w-2xl !p-6 sm:!p-8">
        <Field label={t("service")}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((c) => (
              <button key={c._id} type="button" onClick={() => setCategory(c._id)}
                className={`flex items-center gap-2 rounded-2xl border p-2.5 text-start text-sm font-semibold transition ${category === c._id ? "border-brand-500 bg-brand-50 shadow-glow" : "border-brand-100 bg-white/70 hover:bg-white"}`}>
                <CategoryTile slug={c.slug} size={34} />{c.name[lang]}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t("serviceAreas")} hint={t("serviceAreasHint")}>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <button key={a} type="button" onClick={() => toggleArea(a)} className={`chip !px-3.5 !py-1.5 text-sm transition ${areas.includes(a) ? "bg-brand-500 text-white shadow-glow" : "bg-brand-50 text-ink-soft hover:bg-brand-100"}`}>{a}</button>
            ))}
          </div>
        </Field>

        <Field label={t("bio")} hint={t("optional")}>
          <textarea rows={3} maxLength={500} className="input resize-none" value={bio} onChange={(e) => setBio(e.target.value)} placeholder={t("bioPlaceholder")} />
        </Field>

        <Field label={t("documents")} hint={t("fileRule")}>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed p-8 text-center transition ${dragging ? "scale-[1.02] border-brand-500 bg-brand-50" : "border-brand-200 bg-white/50 hover:bg-white"}`}
          >
            <FileUp size={32} className="animate-float text-brand-500" />
            <p className="text-sm font-semibold">{t("dropFiles")}</p>
            <input ref={inputRef} type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </div>
          <ul className="mt-3 space-y-2">
            {files.map((f, i) => (
              <motion.li key={f.name + i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 rounded-2xl bg-brand-50/70 px-3 py-2 text-sm">
                <FileText size={18} className="text-brand-500" />
                <span className="min-w-0 flex-1 truncate font-medium">{f.name}</span>
                <span className="text-xs text-ink-mute">{(f.size / 1024).toFixed(0)} KB</span>
                <button type="button" onClick={() => setFiles((l) => l.filter((_, x) => x !== i))} className="text-ink-mute hover:text-rose-600" aria-label="Remove"><X size={16} /></button>
              </motion.li>
            ))}
          </ul>
        </Field>

        <ErrorBox message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full"><Send size={18} />{busy ? t("loading") : t("submitApplication")}</button>
      </form>
    </div>
  );
}
