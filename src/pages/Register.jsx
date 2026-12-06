import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserRound, Wrench, ShieldCheck, Rocket } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import Field from "../components/Field.jsx";
import { ErrorBox } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const ROLE_CARDS = [
  { value: "Customer", icon: UserRound, key: "customer" },
  { value: "Provider", icon: Wrench, key: "provider" },
  { value: "Admin", icon: ShieldCheck, key: "admin" },
];

export default function Register() {
  const { register: registerUser } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { role: "Customer" } });

  const selectedRole = watch("role");

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        area: data.area,
        role: data.role,
        language: lang,
        ...(data.role === "Admin" && { inviteCode: data.inviteCode }),
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || t("somethingWrong"));
    }
  };

  return (
    <AuthShell title={t("register")}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Role picker as three tappable cards */}
        <Field label={t("role")}>
          <div className="grid grid-cols-3 gap-2">
            {ROLE_CARDS.map(({ value, icon: Icon, key }) => (
              <label key={value} className="relative cursor-pointer">
                <input type="radio" value={value} className="peer sr-only" {...register("role")} />
                <span className="flex flex-col items-center gap-1 rounded-2xl border border-brand-100 bg-white/70 px-2 py-3 text-center text-xs font-semibold text-ink-soft transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-checked:shadow-glow peer-focus-visible:ring-4 peer-focus-visible:ring-brand-200">
                  <Icon size={20} />
                  {t(key)}
                </span>
              </label>
            ))}
          </div>
        </Field>

        <Field label={t("name")} error={errors.name?.message}>
          <input className="input" autoComplete="name" {...register("name", { required: t("required") })} />
        </Field>

        <Field label={t("email")} error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            className="input"
            {...register("email", { required: t("required"), pattern: { value: /^\S+@\S+\.\S+$/, message: t("invalidEmail") } })}
          />
        </Field>

        <div className="grid gap-x-3 sm:grid-cols-2">
          <Field label={t("phone")} error={errors.phone?.message}>
            <input className="input" inputMode="tel" {...register("phone")} />
          </Field>
          <Field label={t("area")} error={errors.area?.message}>
            <input className="input" {...register("area")} />
          </Field>
        </div>

        <Field label={t("password")} error={errors.password?.message}>
          <input
            type="password"
            autoComplete="new-password"
            className="input"
            {...register("password", { required: t("required"), minLength: { value: 8, message: t("minPassword") } })}
          />
        </Field>

        {selectedRole === "Admin" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
            <Field label={t("inviteCode")} error={errors.inviteCode?.message}>
              <input className="input" {...register("inviteCode", { required: t("required") })} />
            </Field>
          </motion.div>
        )}

        <ErrorBox message={serverError} />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          <Rocket size={18} />
          {isSubmitting ? t("loading") : t("register")}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        {t("haveAccount")}{" "}
        <Link to="/login" className="font-bold text-brand-600 hover:underline">
          {t("login")}
        </Link>
      </p>
    </AuthShell>
  );
}
