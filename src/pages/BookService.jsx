import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CalendarClock, MapPin, Send } from "lucide-react";
import api from "../api/axios.js";
import Field from "../components/Field.jsx";
import { CategoryTile, ErrorBox, PageHeader, SkeletonList, stagger, rise } from "../components/ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { AREAS, apiError, money, toLocalInput } from "../utils/format.js";

export default function BookService() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [categories, setCategories] = useState(null);
  const [selected, setSelected] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { area: user.area || "", address: "", description: "", scheduledAt: toLocalInput(new Date(Date.now() + 3 * 3600 * 1000)) } });

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.categories)).catch(() => setCategories([]));
  }, []);

  const area = watch("area");

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const res = await api.post("/bookings", {
        category: selected._id,
        area: data.area.trim(),
        address: data.address.trim(),
        description: data.description.trim(),
        scheduledAt: new Date(data.scheduledAt).toISOString(),
      });
      toast.success(t("bookingCreated"), res.data.booking.trackingNumber);
      navigate(`/bookings/${res.data.booking._id}`);
    } catch (err) {
      setServerError(apiError(err, t("somethingWrong")));
    }
  };

  return (
    <div>
      <PageHeader title={t("bookService")} subtitle={selected ? t("bookStep2") : t("bookStep1")} />

      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div key="grid" exit={{ opacity: 0, x: -30 }}>
            {categories === null ? (
              <SkeletonList rows={3} height="h-28" />
            ) : (
              <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <motion.button
                    key={cat._id}
                    type="button"
                    variants={rise}
                    whileHover={{ y: -6, rotate: -0.6 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelected(cat)}
                    className="card flex items-center gap-4 text-start transition hover:shadow-pop"
                  >
                    <CategoryTile slug={cat.slug} size={64} />
                    <div>
                      <p className="font-display text-xl font-bold">{cat.name[lang]}</p>
                      <p className="text-sm text-ink-soft">{t("startingFrom")} <span className="font-bold text-brand-700">{money(cat.basePrice, lang)}</span></p>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="card !p-6">
              <button type="button" onClick={() => setSelected(null)} className="mb-4 flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                <ArrowLeft size={16} className="rtl:rotate-180" />{t("changeService")}
              </button>

              <Field label={t("area")} error={errors.area?.message}>
                <input className="input" {...register("area", { required: t("required") })} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {AREAS.map((a) => (
                    <button key={a} type="button" onClick={() => setValue("area", a, { shouldValidate: true })}
                      className={`chip transition ${area === a ? "bg-brand-500 text-white shadow-glow" : "bg-brand-50 text-ink-soft hover:bg-brand-100"}`}>
                      {a}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label={t("address")} error={errors.address?.message}>
                <input className="input" placeholder={t("addressPlaceholder")} {...register("address", { required: t("required") })} />
              </Field>

              <Field label={t("scheduledAt")} error={errors.scheduledAt?.message}>
                <input type="datetime-local" className="input" min={toLocalInput(new Date())}
                  {...register("scheduledAt", { required: t("required"), validate: (v) => new Date(v) > new Date() || t("mustBeFuture") })} />
              </Field>

              <Field label={t("description")} hint={t("optional")}>
                <textarea rows={3} className="input resize-none" placeholder={t("descriptionPlaceholder")} {...register("description")} />
              </Field>

              <ErrorBox message={serverError} />
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                <Send size={18} />{isSubmitting ? t("loading") : t("confirmBooking")}
              </button>
            </form>

            {/* Live summary */}
            <aside className="card h-fit !p-6 lg:sticky lg:top-28">
              <CategoryTile slug={selected.slug} size={64} />
              <p className="mt-3 font-display text-2xl font-extrabold">{selected.name[lang]}</p>
              <p className="mt-4 text-sm text-ink-soft">{t("price")}</p>
              <p className="font-display text-4xl font-extrabold text-brand-700">{money(selected.basePrice, lang)}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink-soft">
                <li className="flex items-center gap-2"><MapPin size={16} className="text-rose-500" />{area || "—"}</li>
                <li className="flex items-center gap-2"><CalendarClock size={16} className="text-brand-500" />{t("providerWillAccept")}</li>
              </ul>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
