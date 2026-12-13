import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import EventCover from "./EventCover";
import SeatMeter from "./SeatMeter";
import Button from "../ui/Button";
import { EventStatusBadge } from "../ui/StatusBadge";
import { eventState } from "../../utils/events";
import { formatCurrency, formatDate, formatTime } from "../../utils/format";

export default function EventCard({ event, to }) {
  const state = eventState(event);
  const muted = state === "ended";
  return (
    <article className={`ticket group overflow-visible ${muted ? "opacity-75" : ""}`}>
      <div className="flex min-w-0 flex-col">
        <div className="overflow-hidden rounded-tl-[calc(var(--radius-ticket)-1px)] max-sm:rounded-tr-[calc(var(--radius-ticket)-1px)]">
          <EventCover event={event} className="h-28" />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="tnum text-sm font-semibold text-ink-mute">{event.eventCode}</span>
            <EventStatusBadge state={state} />
          </div>
          <h3 className="text-xl font-bold leading-snug">
            <Link to={to} className="after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:after:rounded-ticket focus-visible:after:outline-3 focus-visible:after:outline-ultra">
              {event.title}
            </Link>
          </h3>
          <ul className="space-y-1.5 text-sm text-ink-soft">
            <li className="flex items-start gap-2"><CalendarDays size={16} className="mt-0.5 shrink-0 text-ink-mute" aria-hidden="true" /><span><span className="tnum">{formatDate(event.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>, <span className="tnum">{formatTime(event.date)}</span></span></li>
            <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-ink-mute" aria-hidden="true" /><span>{event.venue}</span></li>
          </ul>
        </div>
      </div>
      <div className="ticket-stub flex flex-col justify-between gap-4 p-4 sm:p-5">
        <div>
          <p className="tnum font-display text-2xl font-extrabold leading-none">{formatCurrency(event.price)}</p>
          <p className="mt-1 text-sm text-ink-soft">per ticket</p>
        </div>
        <SeatMeter event={event} />
        <Button to={to} variant={state === "on-sale" || state === "low" ? "primary" : "secondary"} size="sm" className="relative z-10 w-full" aria-label={`View details for ${event.title}`}>
          View details
        </Button>
      </div>
    </article>
  );
}
