import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { addSeats } from "../../api/eventsApi";
import { parseApiError } from "../../utils/errors";
import { useToast } from "../../context/ToastContext";

// Admin dialog: adds seats to an event. The server raises both total and available seats.
export default function AddSeatsDialog({ event, onClose, onAdded }) {
  const toast = useToast();
  const [raw, setRaw] = useState("10");
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => { if (event) { setRaw("10"); setApiError(""); } }, [event]);
  if (!event) return null;

  const n = Number(raw);
  const error = raw.trim() === "" ? "Enter how many seats to add."
    : !Number.isInteger(n) ? "Seats must be a whole number."
    : n < 1 ? "Add at least 1 seat." : null;
  const valid = !error;

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setApiError("");
    try {
      const updated = await addSeats(event._id, n);
      toast.success(`Added ${n} ${n === 1 ? "seat" : "seats"} to ${event.title}.`);
      onAdded?.(updated);
      onClose();
    } catch (err) {
      const { message, details } = parseApiError(err);
      setApiError([message, ...details].join(" "));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      dismissible={!busy}
      size="sm"
      title="Add seats"
      description={event.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="add-seats-form" loading={busy} disabled={!valid}>{busy ? "Adding" : "Add seats"}</Button>
        </>
      }
    >
      <form id="add-seats-form" onSubmit={submit} noValidate>
        <label htmlFor="add-seats" className="mb-1.5 block text-sm font-semibold">Seats to add</label>
        <input
          id="add-seats" type="number" inputMode="numeric" min={1} step={1} value={raw} data-autofocus
          onChange={(e) => setRaw(e.target.value)}
          aria-invalid={error ? "true" : undefined} aria-describedby={error ? "add-seats-error" : undefined}
          className={`tnum h-11 w-full rounded-control border bg-paper px-3 text-lg font-semibold focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25 ${error ? "border-stop" : "border-line-strong"}`}
        />
        {error && <p id="add-seats-error" role="alert" className="mt-1.5 text-sm font-medium text-stop">{error}</p>}
        <dl className="mt-4 space-y-1.5 border-t border-dashed border-line-strong pt-3 text-sm">
          <div className="flex justify-between text-ink-soft"><dt>Total seats</dt><dd className="tnum">{event.totalSeats}{valid && <> → <strong className="text-ink">{event.totalSeats + n}</strong></>}</dd></div>
          <div className="flex justify-between text-ink-soft"><dt>Available now</dt><dd className="tnum">{event.availableSeats}{valid && <> → <strong className="text-ink">{event.availableSeats + n}</strong></>}</dd></div>
        </dl>
        {apiError && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-control bg-stop-wash px-3 py-2.5 text-stop">
            <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="font-medium">{apiError}</p>
          </div>
        )}
      </form>
    </Modal>
  );
}
