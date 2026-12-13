import { useState } from "react";
import { ArrowLeft, CalendarDays, CircleAlert, Info, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Skeleton from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/States";
import { BookingStatusBadge } from "../../components/ui/StatusBadge";
import EventCover from "../../components/events/EventCover";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { cancelBooking, getBooking } from "../../api/bookingsApi";
import { parseApiError } from "../../utils/errors";
import { useToast } from "../../context/ToastContext";
import { bookingPhase } from "../../utils/events";
import { formatCurrency, formatDateTime, shortId } from "../../utils/format";

export default function BookingDetailsPage() {
  const { id } = useParams();
  const { data: booking, error, loading, reload } = useAsync(() => getBooking(id), [id]);
  useDocumentTitle("Booking");
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const doCancel = async () => {
    setCancelling(true);
    setCancelError("");
    try {
      await cancelBooking(id);
      toast.success("Booking cancelled. Your seats have been released.");
      setConfirming(false);
      await reload({ silent: true });
    } catch (e) {
      const { message, details } = parseApiError(e);
      setCancelError([message, ...details].join(" "));
    } finally {
      setCancelling(false);
    }
  };

  const back = (
    <Link to="/app/bookings" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
      <ArrowLeft size={16} aria-hidden="true" /> My bookings
    </Link>
  );
  if (loading) return <>{back}<div role="status" aria-label="Loading booking"><Skeleton className="h-72 w-full max-w-3xl" /></div></>;
  if (error) {
    const missing = error.status === 404 || error.status === 400;
    return <>{back}<ErrorState error={missing ? { message: "We couldn't find that booking in your account." } : error} title={missing ? "Booking not found" : "We couldn't load this booking"} onRetry={missing ? undefined : reload} /></>;
  }

  const ev = booking.event && typeof booking.event === "object" ? booking.event : null;
  const phase = bookingPhase(booking);

  return (
    <>
      {back}
      <div className="max-w-3xl">
        <article className="ticket">
          <div className="flex min-w-0 flex-col">
            {ev && <div className="overflow-hidden rounded-tl-[calc(var(--radius-ticket)-1px)] max-sm:rounded-tr-[calc(var(--radius-ticket)-1px)]"><EventCover event={ev} className="h-32" /></div>}
            <div className="p-5">
              <BookingStatusBadge phase={phase} />
              <h1 className="mt-3 text-3xl font-bold">{ev ? ev.title : "Event no longer available"}</h1>
              {ev ? (
                <ul className="mt-3 space-y-1.5 text-ink-soft">
                  <li className="flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" /><span className="tnum">{formatDateTime(ev.date)}</span></li>
                  <li className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{ev.venue}</li>
                </ul>
              ) : <p className="mt-2 text-ink-soft">The organiser removed this event after you booked it.</p>}
            </div>
          </div>
          <div className="ticket-stub flex flex-col justify-between gap-3 p-4 sm:p-5">
            <div>
              <p className="tnum font-display text-4xl font-extrabold leading-none">{booking.quantity}</p>
              <p className="mt-1 text-sm text-ink-soft">{booking.quantity === 1 ? "ticket" : "tickets"}</p>
            </div>
            <p className="tnum text-sm text-ink-soft">Ref<br /><span className="font-display text-lg font-bold text-ink">{shortId(booking._id)}</span></p>
          </div>
        </article>

        <dl className="mt-6 divide-y divide-line rounded-panel border border-line bg-paper">
          {[
            ["Booking reference", booking._id],
            ["Booked on", formatDateTime(booking.createdAt)],
            ["Tickets", booking.quantity],
            ["Price per ticket", formatCurrency(booking.pricePerTicket)],
            ["Total", formatCurrency(booking.totalPrice)],
            ["Status", booking.status === "cancelled" ? "Cancelled" : "Confirmed"],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr]"><dt className="text-ink-soft">{k}</dt><dd className="tnum break-all font-medium">{v}</dd></div>
          ))}
        </dl>
        {phase === "upcoming" && <p className="mt-4 flex items-start gap-2 text-sm text-ink-soft"><Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />You can cancel this booking any time before the event starts. Your seats go back on sale.</p>}
        <div className="mt-6 flex flex-wrap gap-2">
          {phase === "upcoming" && <Button variant="danger" onClick={() => { setCancelError(""); setConfirming(true); }}>Cancel booking</Button>}
          {ev && phase === "upcoming" && <Button variant="secondary" to={`/app/events/${ev._id}`}>View event</Button>}
          <Button variant="ghost" to="/app/bookings">All bookings</Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirming}
        onCancel={() => setConfirming(false)}
        onConfirm={doCancel}
        loading={cancelling}
        tone="danger"
        title="Cancel this booking?"
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
      >
        <p>{booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"} for <strong className="text-ink">{ev ? ev.title : "this event"}</strong> will be cancelled and the seats released.</p>
        {cancelError && (
          <p role="alert" className="mt-3 flex items-start gap-2 rounded-control bg-stop-wash px-3 py-2.5 font-medium text-stop"><CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{cancelError}</p>
        )}
      </ConfirmDialog>
    </>
  );
}
