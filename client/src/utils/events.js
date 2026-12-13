export const PAGE_SIZE = 9;

export const soldSeats = (e) => Math.max(0, (e.totalSeats ?? 0) - (e.availableSeats ?? 0));
export const sellThrough = (e) => (e.totalSeats > 0 ? soldSeats(e) / e.totalSeats : 0);
export const isPast = (e, now = Date.now()) => new Date(e.date).getTime() <= now;

// 'ended' | 'sold-out' | 'low' | 'on-sale'
export function eventState(e, now = Date.now()) {
  if (isPast(e, now)) return "ended";
  if (e.availableSeats <= 0) return "sold-out";
  if (e.availableSeats <= Math.max(5, Math.ceil(e.totalSeats * 0.1))) return "low";
  return "on-sale";
}

export const canBook = (e, now = Date.now()) => {
  const s = eventState(e, now);
  return s === "on-sale" || s === "low";
};

export function validateQuantity(quantity, event) {
  if (!Number.isInteger(quantity)) return "Enter a whole number of tickets.";
  if (quantity < 1) return "Choose at least 1 ticket.";
  if (quantity > event.availableSeats) {
    return event.availableSeats === 1
      ? "Only 1 seat is left."
      : `Only ${event.availableSeats} seats are left.`;
  }
  return null;
}

export const DEFAULT_FILTERS = {
  q: "",
  venue: "",
  from: "",
  to: "",
  maxPrice: "",
  availableOnly: false,
  includePast: false,
  sort: "soonest",
};

const dayStart = (yyyyMmDd) => new Date(`${yyyyMmDd}T00:00:00`).getTime();
const dayEnd = (yyyyMmDd) => new Date(`${yyyyMmDd}T23:59:59.999`).getTime();

export function filterEvents(events, f, now = Date.now()) {
  const q = f.q.trim().toLowerCase();
  const list = events.filter((e) => {
    const t = new Date(e.date).getTime();
    if (!f.includePast && t <= now) return false;
    if (q && !`${e.title} ${e.eventCode} ${e.description} ${e.venue}`.toLowerCase().includes(q)) return false;
    if (f.venue && e.venue !== f.venue) return false;
    if (f.from && t < dayStart(f.from)) return false;
    if (f.to && t > dayEnd(f.to)) return false;
    if (f.maxPrice !== "" && e.price > Number(f.maxPrice)) return false;
    if (f.availableOnly && e.availableSeats <= 0) return false;
    return true;
  });
  return sortEvents(list, f.sort);
}

export function sortEvents(events, sort) {
  const by = {
    soonest: (a, b) => new Date(a.date) - new Date(b.date),
    latest: (a, b) => new Date(b.date) - new Date(a.date),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "seats-desc": (a, b) => b.availableSeats - a.availableSeats,
    "name-asc": (a, b) => a.title.localeCompare(b.title),
  };
  return [...events].sort(by[sort] || by.soonest);
}

export const uniqueVenues = (events) => [...new Set(events.map((e) => e.venue))].sort((a, b) => a.localeCompare(b));

export function paginate(items, page, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * size, current * size), page: current, pages, total: items.length };
}

// Bookings -------------------------------------------------------------------

// 'cancelled' | 'removed' (event deleted) | 'completed' | 'upcoming'
export function bookingPhase(b, now = Date.now()) {
  if (b.status === "cancelled") return "cancelled";
  if (!b.event || typeof b.event !== "object") return "removed";
  return isPast(b.event, now) ? "completed" : "upcoming";
}

export function bookingStats(bookings, now = Date.now()) {
  const stats = { total: bookings.length, upcoming: 0, completed: 0, cancelled: 0, removed: 0 };
  bookings.forEach((b) => { stats[bookingPhase(b, now)] += 1; });
  return stats;
}

export const sortBookingsNewest = (bookings) =>
  [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
