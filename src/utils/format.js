// Small helpers shared by all pages
export const localeOf = (lang) => (lang === "ur" ? "ur-PK" : "en-PK");

export const money = (amount, lang) => `PKR ${Number(amount || 0).toLocaleString(localeOf(lang))}`;

export const dateTime = (value, lang) =>
  new Date(value).toLocaleString(localeOf(lang), { dateStyle: "medium", timeStyle: "short" });

export const dateOnly = (value, lang) =>
  new Date(value).toLocaleDateString(localeOf(lang), { dateStyle: "medium" });

// Value for <input type="datetime-local"> = local time in "YYYY-MM-DDTHH:mm"
export const toLocalInput = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// One fresh key per user action (one click on "Pay"). Reused only when retrying the same action.
export const newIdempotencyKey = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `key-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

export const apiError = (err, fallback) => err?.response?.data?.message || fallback;

// Areas used for the quick-pick chips (same spellings as the seed data so jobs match)
export const AREAS = ["Gulshan-e-Iqbal", "Gulistan-e-Johar", "DHA", "Clifton", "North Nazimabad", "Saddar", "PECHS", "Malir"];

// Colour + icon name per booking status, used by chips and the timeline
export const STATUS_STYLE = {
  Requested: "bg-peach-300/40 text-peach-500",
  Accepted: "bg-brand-100 text-brand-700",
  "On the way": "bg-sky-100 text-sky-600",
  "In progress": "bg-rose-500/15 text-rose-600",
  Completed: "bg-mint-300/50 text-emerald-700",
  Cancelled: "bg-slate-200 text-slate-500",
};

export const STATUS_FLOW = ["Requested", "Accepted", "On the way", "In progress", "Completed"];

// Every category gets its own icon + gradient so the grid feels alive even without photos
export const CATEGORY_LOOK = {
  plumber: { icon: "Droplets", grad: "from-sky-300 to-brand-400" },
  electrician: { icon: "Zap", grad: "from-amber-200 to-peach-400" },
  "ac-technician": { icon: "Snowflake", grad: "from-mint-300 to-sky-300" },
  "home-cleaning": { icon: "Sparkles", grad: "from-rose-400 to-peach-300" },
  carpenter: { icon: "Hammer", grad: "from-peach-400 to-rose-400" },
};
