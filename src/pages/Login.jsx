import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import AuthShell from "../components/AuthShell.jsx";
import Field from "../components/Field.jsx";
import { ErrorBox } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await login(data.email, data.password);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || t("somethingWrong"));
    }
  };

  return (
    <AuthShell title={t("welcomeBack")}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label={t("email")} error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            className="input"
            placeholder="you@example.com"
            {...register("email", { required: t("required"), pattern: { value: /^\S+@\S+\.\S+$/, message: t("invalidEmail") } })}
          />
        </Field>

        <Field label={t("password")} error={errors.password?.message}>
          <div className="relative">
            <input type={showPassword ? "text" : "password"} autoComplete="current-password" className="input !pe-12" {...register("password", { required: t("required") })} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute end-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink" aria-label={t("showPassword")}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>

        <ErrorBox message={serverError} />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          <LogIn size={18} />
          {isSubmitting ? t("loading") : t("login")}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        {t("noAccount")}{" "}
        <Link to="/register" className="font-bold text-brand-600 hover:underline">
          {t("register")}
        </Link>
      </p>
    </AuthShell>
  );
}
