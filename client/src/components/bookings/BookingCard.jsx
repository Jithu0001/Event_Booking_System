import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { BookingStatusBadge } from "../ui/StatusBadge";
import { bookingPhase } from "../../utils/events";
import { formatCurrency, formatDate, formatDateTime, shortId } from "../../utils/format";

export default function BookingCard({ booking }) {
  const phase = bookingPhase(booking);
  const ev = booking.event && typeof booking.event === "object" ? booking.event : null;
  return (
    <article className="relative rounded-panel border border-line bg-paper p-4 transition-colors hover:border-line-strong">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug">
            <Link to={`/app/bookings/${booking._id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-panel focus-visible:after:outline-3 focus-visible:after:outline-ultra">
              {ev ? ev.title : "Event no longer available"}
            </Link>
          </h3>
          {ev && (
            <ul className="mt-1.5 space-y-1 text-sm text-ink-soft">
              <li className="flex items-center gap-2"><CalendarDays size={15} className="text-ink-mute" aria-hidden="true" /><span className="tnum">{formatDateTime(ev.date)}</span></li>
              <li className="flex items-center gap-2"><MapPin size={15} className="text-ink-mute" aria-hidden="true" />{ev.venue}</li>
            </ul>
          )}
        </div>
        <ChevronRight size={20} className="mt-1 shrink-0 text-ink-mute" aria-hidden="true" />
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-dashed border-line-strong pt-3">
        <BookingStatusBadge phase={phase} />
        <p className="tnum text-sm text-ink-soft">
          {booking.quantity} × {formatCurrency(booking.pricePerTicket)} = <span className="font-display text-lg font-bold text-ink">{formatCurrency(booking.totalPrice)}</span>
        </p>
      </div>
      <p className="tnum mt-2 text-xs text-ink-mute">Booked {formatDate(booking.createdAt)} · Ref {shortId(booking._id)}</p>
    </article>
  );
}
