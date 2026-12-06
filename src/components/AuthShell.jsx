import { motion } from "framer-motion";
import { Droplets, Zap, Snowflake, Sparkles, Hammer } from "lucide-react";
import LanguageSwitch from "./LanguageSwitch.jsx";
import { Aurora, Logo } from "./ui.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

// Floating service bubbles around the knock rings: the one memorable moment of the app
const BUBBLES = [
  { Icon: Droplets, grad: "from-sky-300 to-brand-400", pos: "top-[8%] start-[8%]", delay: 0 },
  { Icon: Zap, grad: "from-amber-200 to-peach-400", pos: "top-[16%] end-[6%]", delay: 0.8 },
  { Icon: Snowflake, grad: "from-mint-300 to-sky-300", pos: "bottom-[14%] start-[2%]", delay: 1.6 },
  { Icon: Sparkles, grad: "from-rose-400 to-peach-300", pos: "bottom-[6%] end-[14%]", delay: 2.4 },
  { Icon: Hammer, grad: "from-peach-400 to-rose-400", pos: "top-[46%] end-[6%]", delay: 3.2 },
];

// Split screen used by login and register: brand stage on one side, the form on the other
export default function AuthShell({ title, children }) {
  const { t } = useLanguage();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <Aurora />

      {/* Brand stage (hidden on small phones to keep the form first) */}
      <section className="relative hidden items-center justify-center overflow-hidden lg:flex">
        <div className="relative grid h-[26rem] w-[26rem] place-items-center">
          {[0, 0.9, 1.8].map((delay) => (
            <span key={delay} className="absolute inset-0 animate-ripple rounded-full border-2 border-brand-400/50" style={{ animationDelay: `${delay}s` }} />
          ))}
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.1 }} className="origin-bottom animate-knock">
            <Logo size={150} animated={false} />
          </motion.div>
        </div>
        {BUBBLES.map(({ Icon, grad, pos, delay }) => (
          <motion.span
            key={pos}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.4 + delay / 4 }}
            className={`absolute ${pos}`}
          >
            <span className={`grid h-16 w-16 animate-float place-items-center rounded-3xl bg-gradient-to-br text-white shadow-pop ${grad}`} style={{ animationDelay: `${delay}s` }}>
              <Icon size={28} />
            </span>
          </motion.span>
        ))}
        <div className="absolute inset-x-10 bottom-12 text-center">
          <h2 className="font-display text-5xl font-extrabold tracking-tight">{t("appName")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-ink-soft">{t("tagline")}</p>
        </div>
      </section>

      {/* Form side */}
      <section className="flex items-center justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 180, damping: 22 }} className="w-full max-w-md">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 lg:invisible">
              <Logo size={40} />
              <span className="font-display text-2xl font-extrabold">{t("appName")}</span>
            </div>
            <LanguageSwitch />
          </div>
          <div className="card !p-7 sm:!p-8">
            <h1 className="mb-1 font-display text-3xl font-extrabold lg:mb-6">{title}</h1>
            <p className="mb-6 text-sm text-ink-soft lg:hidden">{t("tagline")}</p>
            {children}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
