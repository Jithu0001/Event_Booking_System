import { useState } from "react";
import { CircleAlert, Minus, Plus, TicketCheck } from "lucide-react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import SeatMeter from "./SeatMeter";
import { EventStatusBadge } from "../ui/StatusBadge";
import { canBook, eventState, validateQuantity } from "../../utils/events";
import { formatCurrency, formatDateTime, shortId } from "../../utils/format";
import { createBooking } from "../../api/bookingsApi";
import { parseApiError } from "../../utils/errors";
import { useToast } from "../../context/ToastContext";

const UNAVAILABLE = {
  ended: "This event has already started or finished, so tickets can't be booked.",
  "sold-out": "Every seat for this event has been booked.",
};

export default function BookingPanel({ event, onBooked }) {
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [raw, setRaw] = useState("1");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [booking, setBooking] = useState(null);

  const state = eventState(event);
  const bookable = canBook(event);
  const quantityError = bookable ? validateQuantity(quantity, event) : null;
  const total = event.price * (Number.isInteger(quantity) && quantity > 0 ? quantity : 0);

  const setQty = (n) => { setQuantity(n); setRaw(String(n)); };
  const onInput = (e) => {
    const text = e.target.value;
    setRaw(text);
    setQuantity(text.trim() === "" ? NaN : Number(text));
  };
  const step = (d) => setQty(Math.min(event.availableSeats, Math.max(1, (Number.isInteger(quantity) ? quantity : 0) + d)));

  const submit = async () => {
    setSubmitting(true);
    setApiError("");
    try {
      // The server is the authority on seats and dates; success is only shown once it confirms.
      const created = await createBooking({ eventId: event._id, quantity });
      setBooking(created);
      setConfirming(false);
      toast.success(`Booked ${created.quantity} ${created.quantity === 1 ? "ticket" : "tickets"} for ${event.title}.`);
      onBooked?.();
    } catch (e) {
      const { message, details } = parseApiError(e);
      setApiError([message, ...details].join(" "));
      onBooked?.();
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <section aria-live="polite" className="animate-print rounded-panel border border-go/40 bg-go-wash p-5">
        <TicketCheck size={28} className="text-go" aria-hidden="true" />
        <h2 className="mt-3 text-2xl font-bold">You're booked</h2>
        <p className="mt-1 text-ink-soft">
          <span className="tnum font-semibold text-ink">{booking.quantity}</span> {booking.quantity === 1 ? "ticket" : "tickets"} for {event.title}, {formatCurrency(booking.totalPrice)} in total.
        </p>
        <p className="tnum mt-2 text-sm text-ink-soft">Reference {shortId(booking._id)}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button to={`/app/bookings/${booking._id}`}>View booking</Button>
          {canBook(event) && (
            <Button variant="secondary" onClick={() => { setBooking(null); setQty(1); }}>Book more</Button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="book-heading" className="rounded-panel border border-line bg-paper p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 id="book-heading" className="text-xl font-bold">Book tickets</h2>
        <EventStatusBadge state={state} />
      </div>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="tnum font-display text-3xl font-extrabold">{formatCurrency(event.price)}</span>
        <span className="text-ink-soft">per ticket</span>
      </p>
      <SeatMeter event={event} className="mt-3" />

      {!bookable ? (
        <p className="mt-5 rounded-control bg-canvas px-3 py-3 text-ink-soft">{UNAVAILABLE[state]}</p>
      ) : (
        <>
          <div className="mt-5">
            <label htmlFor="quantity" className="mb-1.5 block text-sm font-semibold">Number of tickets</label>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Remove one ticket" onClick={() => step(-1)} disabled={!(quantity > 1)} className="grid h-11 w-11 place-items-center rounded-control border border-line-strong hover:bg-ultra-wash disabled:opacity-40"><Minus size={18} /></button>
              <input
                id="quantity" type="number" inputMode="numeric" min={1} max={event.availableSeats} step={1}
                value={raw} onChange={onInput}
                aria-invalid={quantityError ? "true" : undefined} aria-describedby={quantityError ? "quantity-error" : undefined}
                className={`tnum h-11 w-20 rounded-control border bg-paper text-center text-lg font-semibold focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25 ${quantityError ? "border-stop" : "border-line-strong"}`}
              />
              <button type="button" aria-label="Add one ticket" onClick={() => step(1)} disabled={quantity >= event.availableSeats} className="grid h-11 w-11 place-items-center rounded-control border border-line-strong hover:bg-ultra-wash disabled:opacity-40"><Plus size={18} /></button>
            </div>
            {quantityError && <p id="quantity-error" role="alert" className="mt-1.5 text-sm font-medium text-stop">{quantityError}</p>}
          </div>
          <dl className="mt-5 space-y-1.5 border-t border-dashed border-line-strong pt-4">
            <div className="flex justify-between text-ink-soft"><dt>{formatCurrency(event.price)} × {Number.isInteger(quantity) && quantity > 0 ? quantity : 0}</dt><dd className="tnum">{formatCurrency(total)}</dd></div>
            <div className="flex items-baseline justify-between"><dt className="font-semibold">Total</dt><dd className="tnum font-display text-2xl font-extrabold" data-testid="total">{formatCurrency(total)}</dd></div>
          </dl>
          <Button className="mt-4 w-full" size="lg" disabled={Boolean(quantityError)} onClick={() => { setApiError(""); setConfirming(true); }}>Book tickets</Button>
        </>
      )}

      <Modal
        open={confirming}
        onClose={() => !submitting && setConfirming(false)}
        dismissible={!submitting}
        title="Confirm your booking"
        description="Check the details. Your seats are only held once the booking is confirmed."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={submitting}>Go back</Button>
            <Button onClick={submit} loading={submitting} data-autofocus>{submitting ? "Booking" : "Confirm booking"}</Button>
          </>
        }
      >
        <dl className="space-y-2.5">
          {[
            ["Event", event.title],
            ["When", formatDateTime(event.date)],
            ["Venue", event.venue],
            ["Tickets", `${quantity} × ${formatCurrency(event.price)}`],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5rem_1fr] gap-3"><dt className="text-ink-soft">{k}</dt><dd className="tnum font-medium">{v}</dd></div>
          ))}
          <div className="grid grid-cols-[5rem_1fr] gap-3 border-t border-dashed border-line-strong pt-2.5"><dt className="font-semibold">Total</dt><dd className="tnum font-display text-xl font-extrabold">{formatCurrency(total)}</dd></div>
        </dl>
        {apiError && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-control bg-stop-wash px-3 py-2.5 text-stop">
            <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="font-medium">{apiError}</p>
          </div>
        )}
      </Modal>
    </section>
  );
}
