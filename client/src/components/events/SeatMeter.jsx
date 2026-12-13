import { eventState, sellThrough } from "../../utils/events";

export default function SeatMeter({ event, className = "" }) {
  const state = eventState(event);
  const sold = Math.round(sellThrough(event) * 100);
  const color = state === "sold-out" ? "bg-stop" : state === "low" ? "bg-wait" : "bg-ultra";
  const left = `${event.availableSeats} of ${event.totalSeats} seats left`;
  return (
    <div className={className}>
      <div className="h-1.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`${sold}% sold. ${left}`}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${sold}%` }} />
      </div>
      <p className="tnum mt-1.5 text-xs text-ink-soft">{left}</p>
    </div>
  );
}
