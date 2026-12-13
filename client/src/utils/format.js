const LOCALE = import.meta.env.VITE_LOCALE || "en-IN";
const CURRENCY = import.meta.env.VITE_CURRENCY || "INR";

export function formatCurrency(value) {
  const n = Number(value) || 0;
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
}

export const formatNumber = (n) => new Intl.NumberFormat(LOCALE).format(Number(n) || 0);

export const formatDate = (iso, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  iso ? new Intl.DateTimeFormat(LOCALE, opts).format(new Date(iso)) : "—";

export const formatTime = (iso) =>
  iso ? new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit" }).format(new Date(iso)) : "—";

export const formatDateTime = (iso) =>
  iso ? `${formatDate(iso, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}, ${formatTime(iso)}` : "—";

export function relativeFromNow(iso, now = Date.now()) {
  const diff = new Date(iso).getTime() - now;
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  const hours = Math.round(abs / 3600000);
  const days = Math.round(abs / 86400000);
  const unit = mins < 60 ? `${mins} min` : hours < 48 ? `${hours} hr` : `${days} days`;
  if (mins < 1) return "now";
  return diff >= 0 ? `in ${unit}` : `${unit} ago`;
}

const pad = (n) => String(n).padStart(2, "0");

// <input type="datetime-local"> works in local time without a zone.
export function toDateTimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const fromDateTimeLocal = (value) => (value ? new Date(value).toISOString() : undefined);

export const shortId = (id = "") => String(id).slice(-8).toUpperCase();
