import { ArrowLeft, CalendarDays, Clock, MapPin, Armchair } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EventCover from "../../components/events/EventCover";
import BookingPanel from "../../components/events/BookingPanel";
import Skeleton from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";
import { ErrorState } from "../../components/ui/States";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getEvent } from "../../api/eventsApi";
import { formatDate, formatNumber, formatTime } from "../../utils/format";

export default function EventDetailsPage() {
  const { id } = useParams();
  const { data: event, error, loading, reload } = useAsync(() => getEvent(id), [id]);
  useDocumentTitle(event?.title || "Event");

  const back = (
    <Link to="/app/events" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
      <ArrowLeft size={16} aria-hidden="true" /> All events
    </Link>
  );

  if (loading) {
    return (
      <>
        {back}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" role="status" aria-label="Loading event">
          <div><Skeleton className="h-56 w-full" /><Skeleton className="mt-6 h-9 w-2/3" /><Skeleton className="mt-4 h-24 w-full" /></div>
          <Skeleton className="h-80 w-full" />
        </div>
      </>
    );
  }
  if (error) {
    const missing = error.status === 404 || error.status === 400;
    return (
      <>
        {back}
        <ErrorState
          error={missing ? { message: "This event doesn't exist, or it has been removed." } : error}
          title={missing ? "Event not found" : "We couldn't load this event"}
          onRetry={missing ? undefined : reload}
        />
        {missing && <Button to="/app/events" variant="secondary" className="mt-4">Browse events</Button>}
      </>
    );
  }

  const facts = [
    [CalendarDays, "Date", formatDate(event.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })],
    [Clock, "Starts", formatTime(event.date)],
    [MapPin, "Venue", event.venue],
    [Armchair, "Capacity", `${formatNumber(event.totalSeats)} seats`],
  ];

  return (
    <>
      {back}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article>
          <div className="overflow-hidden rounded-ticket border border-line"><EventCover event={event} className="h-48 sm:h-64" /></div>
          <p className="tnum mt-6 text-sm font-semibold text-ink-mute">{event.eventCode}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-5xl">{event.title}</h1>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map(([Icon, label, value]) => (
              <div key={label} className="flex items-start gap-3 rounded-panel border border-line bg-paper px-4 py-3">
                <Icon size={18} className="mt-0.5 shrink-0 text-ultra" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-sm text-ink-soft">{label}</dt><dd className="tnum font-semibold">{value}</dd></div>
              </div>
            ))}
          </dl>
          <section className="mt-8" aria-labelledby="about">
            <h2 id="about" className="text-xl font-bold">About this event</h2>
            <p className="mt-2 max-w-[68ch] whitespace-pre-line text-[1.02rem] leading-relaxed text-ink-soft">{event.description}</p>
          </section>
        </article>
        <div className="lg:sticky lg:top-24">
          <BookingPanel event={event} onBooked={() => reload({ silent: true })} />
        </div>
      </div>
    </>
  );
}
