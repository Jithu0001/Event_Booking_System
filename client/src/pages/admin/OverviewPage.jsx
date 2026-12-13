import { CalendarPlus, Info } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { EventStatusBadge } from "../../components/ui/StatusBadge";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listEvents } from "../../api/eventsApi";
import { eventState, isPast, sellThrough, soldSeats } from "../../utils/events";
import { formatCurrency, formatDateTime, formatNumber } from "../../utils/format";

export function summarize(events, now = Date.now()) {
  const upcoming = events.filter((e) => !isPast(e, now));
  const capacity = upcoming.reduce((n, e) => n + e.totalSeats, 0);
  const sold = upcoming.reduce((n, e) => n + soldSeats(e), 0);
  return {
    total: events.length,
    upcoming: upcoming.length,
    past: events.length - upcoming.length,
    sold,
    open: upcoming.reduce((n, e) => n + e.availableSeats, 0),
    capacity,
    rate: capacity ? sold / capacity : 0,
    soldOut: upcoming.filter((e) => e.availableSeats === 0).length,
  };
}

function Bar({ value }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line" role="img" aria-label={`${Math.round(value * 100)}% sold`}>
      <div className={`h-full rounded-full ${value >= 1 ? "bg-stop" : value >= 0.8 ? "bg-wait" : "bg-ultra"}`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

export default function OverviewPage() {
  useDocumentTitle("Overview");
  const { data, error, loading, reload } = useAsync(listEvents, []);
  const events = data ?? [];
  const s = summarize(events);
  const board = events.filter((e) => !isPast(e)).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 8);

  return (
    <>
      <PageHeader title="Box office" actions={<Button to="/admin/events/new" icon={CalendarPlus}>Create event</Button>}>
        How your upcoming events are selling.
      </PageHeader>
      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading overview"><Skeleton className="h-24 w-full" /><Skeleton className="h-72 w-full" /></div>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load the overview" />
      ) : events.length === 0 ? (
        <EmptyState icon={CalendarPlus} title="No events yet" action={<Button to="/admin/events/new">Create your first event</Button>}>
          Events you create will appear here with live ticket sales.
        </EmptyState>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line lg:grid-cols-4">
            {[
              ["Events", s.total, `${s.upcoming} upcoming, ${s.past} past`],
              ["Tickets sold", formatNumber(s.sold), "across upcoming events"],
              ["Seats still open", formatNumber(s.open), `${s.soldOut} ${s.soldOut === 1 ? "event" : "events"} sold out`],
              ["Sold so far", `${Math.round(s.rate * 100)}%`, "of upcoming capacity"],
            ].map(([label, value, note]) => (
              <div key={label} className="bg-paper px-5 py-4">
                <dd className="tnum font-display text-3xl font-bold leading-none">{value}</dd>
                <dt className="mt-1.5 font-medium">{label}</dt>
                <p className="text-sm text-ink-soft">{note}</p>
              </div>
            ))}
          </dl>

          <section className="mt-8" aria-labelledby="board">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="board" className="text-xl font-bold">Coming up</h2>
              <Link to="/admin/events" className="text-sm font-semibold text-ultra underline-offset-4 hover:underline">Manage all events</Link>
            </div>
            {board.length === 0 ? (
              <EmptyState title="No upcoming events" action={<Button to="/admin/events/new">Create an event</Button>}>Every event so far has already started.</EmptyState>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-paper">
                {board.map((e) => (
                  <li key={e._id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0">
                      <Link to={`/admin/events/${e._id}/edit`} className="font-semibold underline-offset-4 hover:underline">{e.title}</Link>
                      <p className="tnum text-sm text-ink-soft">{formatDateTime(e.date)}, at {e.venue}</p>
                    </div>
                    <div>
                      <Bar value={sellThrough(e)} />
                      <p className="tnum mt-1 text-sm text-ink-soft">{soldSeats(e)} of {e.totalSeats} sold, {e.availableSeats} left</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="tnum font-semibold">{formatCurrency(e.price)}</span>
                      <EventStatusBadge state={eventState(e)} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="mt-8 flex items-start gap-3 rounded-panel border border-line bg-paper px-4 py-4 text-sm text-ink-soft">
            <Info size={18} className="mt-0.5 shrink-0 text-ultra" aria-hidden="true" />
            <p>Figures here come from each event's seat counts. The API doesn't yet provide revenue, booking counts by status, registered users, or a list of recent bookings, so those aren't shown.</p>
          </aside>
        </>
      )}
    </>
  );
}
