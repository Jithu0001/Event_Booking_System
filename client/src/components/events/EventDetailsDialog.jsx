import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { EventStatusBadge } from "../ui/StatusBadge";
import SeatMeter from "./SeatMeter";
import { eventState, soldSeats } from "../../utils/events";
import { formatCurrency, formatDateTime } from "../../utils/format";

export default function EventDetailsDialog({ event, onClose, onDelete, onAddSeats }) {
  if (!event) return null;
  const rows = [
    ["Event code", event.eventCode],
    ["Date and time", formatDateTime(event.date)],
    ["Venue", event.venue],
    ["Ticket price", formatCurrency(event.price)],
    ["Seats", `${event.totalSeats} total, ${soldSeats(event)} sold, ${event.availableSeats} available`],
    ["Created", formatDateTime(event.createdAt)],
  ];
  return (
    <Modal
      open
      onClose={onClose}
      title={event.title}
      size="lg"
      footer={
        <>
          <Button variant="danger-ghost" onClick={() => onDelete(event)}>Delete event</Button>
          {onAddSeats && eventState(event) !== "ended" && <Button variant="secondary" onClick={() => onAddSeats(event)}>Add seats</Button>}
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button to={`/admin/events/${event._id}/edit`}>Edit event</Button>
        </>
      }
    >
      <EventStatusBadge state={eventState(event)} />
      <p className="mt-3 whitespace-pre-line text-ink-soft">{event.description}</p>
      <SeatMeter event={event} className="mt-4" />
      <dl className="mt-5 divide-y divide-line rounded-panel border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[9rem_1fr]"><dt className="text-ink-soft">{k}</dt><dd className="tnum font-medium">{v}</dd></div>
        ))}
      </dl>
    </Modal>
  );
}
