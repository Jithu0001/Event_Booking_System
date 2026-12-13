import { Link } from "react-router-dom";
import BookingCard from "./BookingCard";
import { BookingStatusBadge } from "../ui/StatusBadge";
import { bookingPhase } from "../../utils/events";
import { formatCurrency, formatDate, formatDateTime, shortId } from "../../utils/format";

// A table from md up; stacked cards below, so nothing needs sideways scrolling.
export default function BookingTable({ bookings }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-panel border border-line bg-paper md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Your bookings</caption>
          <thead className="border-b border-line bg-canvas/60 text-ink-soft">
            <tr>
              {["Event", "Event date", "Booked on", "Tickets", "Each", "Total", "Status"].map((h, i) => (
                <th key={h} scope="col" className={`px-4 py-3 font-semibold ${i >= 3 && i <= 5 ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bookings.map((b) => {
              const ev = b.event && typeof b.event === "object" ? b.event : null;
              return (
                <tr key={b._id} className="hover:bg-ultra-wash/40">
                  <td className="px-4 py-3">
                    <Link to={`/app/bookings/${b._id}`} className="font-semibold text-ink underline-offset-4 hover:underline">
                      {ev ? ev.title : "Event no longer available"}
                    </Link>
                    <div className="tnum text-xs text-ink-mute">Ref {shortId(b._id)}</div>
                  </td>
                  <td className="tnum px-4 py-3 text-ink-soft">{ev ? formatDateTime(ev.date) : "—"}</td>
                  <td className="tnum px-4 py-3 text-ink-soft">{formatDate(b.createdAt)}</td>
                  <td className="tnum px-4 py-3 text-right">{b.quantity}</td>
                  <td className="tnum px-4 py-3 text-right text-ink-soft">{formatCurrency(b.pricePerTicket)}</td>
                  <td className="tnum px-4 py-3 text-right font-semibold">{formatCurrency(b.totalPrice)}</td>
                  <td className="px-4 py-3"><BookingStatusBadge phase={bookingPhase(b)} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {bookings.map((b) => <BookingCard key={b._id} booking={b} />)}
      </div>
    </>
  );
}
