import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, CalendarPlus, ClipboardList, Wallet, Briefcase, ShieldCheck, LayoutDashboard, FileCheck2, Users, Receipt, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import LanguageSwitch from "./LanguageSwitch.jsx";
import NotificationBell from "./NotificationBell.jsx";
import { Logo } from "./ui.jsx";

// One list per role: the same links feed the top pill (desktop) and the bottom bar (mobile)
const LINKS = {
  Customer: [
    { to: "/dashboard", key: "home", icon: Home },
    { to: "/book", key: "bookService", icon: CalendarPlus },
    { to: "/bookings", key: "myBookings", icon: ClipboardList },
    { to: "/wallet", key: "wallet", icon: Wallet },
  ],
  Provider: [
    { to: "/dashboard", key: "home", icon: Home },
    { to: "/provider/jobs", key: "jobs", icon: Briefcase },
    { to: "/provider/apply", key: "verification", icon: ShieldCheck },
  ],
  Admin: [
    { to: "/dashboard", key: "home", icon: Home },
    { to: "/admin", key: "overview", icon: LayoutDashboard, end: true },
    { to: "/admin/applications", key: "applications", icon: FileCheck2 },
    { to: "/admin/bookings", key: "bookings", icon: ClipboardList },
    { to: "/admin/users", key: "users", icon: Users },
    { to: "/admin/transactions", key: "payments", icon: Receipt },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const links = LINKS[user.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (link) => (link.end ? pathname === link.to : pathname === link.to || pathname.startsWith(`${link.to}/`));

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-3xl border border-white bg-white/70 px-4 py-2.5 shadow-soft backdrop-blur-xl">
          <Link to="/dashboard" className="group flex items-center gap-2.5">
            <Logo size={38} animated={false} />
            <span className="font-display text-2xl font-extrabold tracking-tight">{t("appName")}</span>
          </Link>

          {/* Desktop links: the highlight pill slides between items */}
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="relative rounded-2xl px-4 py-2 text-sm font-semibold text-ink-soft transition hover:text-ink">
                {isActive(link) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-brand-100 to-rose-400/20" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className={`relative ${isActive(link) ? "text-brand-700" : ""}`}>{t(link.key)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <NotificationBell />
            <div className="hidden items-center gap-2 border-s border-brand-100 ps-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-peach-400 to-rose-500 font-display text-sm font-bold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="max-w-[8rem] truncate text-sm font-bold">{user.name}</p>
                <p className="text-xs text-ink-mute">{t(user.role.toLowerCase())}</p>
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="btn-ghost !p-2.5 hover:!text-rose-600" aria-label={t("logout")} title={t("logout")}>
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-3xl border border-white bg-white/85 p-1.5 shadow-pop backdrop-blur-xl lg:hidden">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link);
          return (
            <NavLink key={link.to} to={link.to} end={link.end} className="relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-semibold">
              {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-2xl bg-brand-100" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <Icon size={20} className={`relative ${active ? "text-brand-600" : "text-ink-mute"}`} />
              <span className={`relative max-w-full truncate px-0.5 ${active ? "text-brand-700" : "text-ink-mute"}`}>{t(link.key)}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
