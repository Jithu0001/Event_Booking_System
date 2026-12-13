import { CalendarSearch, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import BookingCard from "../../components/bookings/BookingCard";
import EventCover from "../../components/events/EventCover";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useAuth } from "../../context/AuthContext";
import { listMyBookings } from "../../api/bookingsApi";
import { bookingPhase, bookingStats, sortBookingsNewest } from "../../utils/events";
import { formatCurrency, formatDateTime, relativeFromNow } from "../../utils/format";

function Figures({ stats }) {
  const items = [
    ["Total bookings", stats.total],
    ["Upcoming", stats.upcoming],
    ["Completed", stats.completed],
    ["Cancelled", stats.cancelled],
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="bg-paper px-5 py-4">
          <dd className="tnum font-display text-3xl font-bold leading-none">{value}</dd>
          <dt className="mt-1.5 text-sm text-ink-soft">{label}</dt>
        </div>
      ))}
    </dl>
  );
}

function NextUp({ booking }) {
  const ev = booking.event;
  return (
    <section aria-labelledby="next-up" className="mt-8">
      <h2 id="next-up" className="mb-3 text-xl font-bold">Your next event</h2>
      <article className="ticket">
        <div className="flex min-w-0 flex-col">
          <div className="overflow-hidden rounded-tl-[calc(var(--radius-ticket)-1px)] max-sm:rounded-tr-[calc(var(--radius-ticket)-1px)]"><EventCover event={ev} className="h-32" /></div>
          <div className="p-5">
            <h3 className="text-2xl font-bold">
              <Link to={`/app/bookings/${booking._id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-ticket focus-visible:after:outline-3 focus-visible:after:outline-ultra">{ev.title}</Link>
            </h3>
            <p className="tnum mt-1 text-ink-soft">{formatDateTime(ev.date)}</p>
            <p className="text-ink-soft">{ev.venue}</p>
          </div>
        </div>
        <div className="ticket-stub flex flex-col justify-between gap-3 p-4 sm:p-5">
          <div>
            <p className="tnum font-display text-2xl font-extrabold leading-none">{relativeFromNow(ev.date)}</p>
            <p className="mt-1 text-sm text-ink-soft">until doors</p>
          </div>
          <p className="tnum text-sm text-ink-soft"><span className="font-semibold text-ink">{booking.quantity}</span> {booking.quantity === 1 ? "ticket" : "tickets"}<br />{formatCurrency(booking.totalPrice)}</p>
        </div>
      </article>
    </section>
  );
}

export default function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(listMyBookings, []);

  const bookings = data ?? [];
  const stats = bookingStats(bookings);
  const upcoming = bookings
    .filter((b) => bookingPhase(b) === "upcoming")
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date));
  const recent = sortBookingsNewest(bookings).slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}`}
        actions={<Button to="/app/events" icon={CalendarSearch}>Browse events</Button>}
      >
        Your bookings and what's coming up.
      </PageHeader>

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading your dashboard">
          <Skeleton className="h-24 w-full" /><Skeleton className="h-52 w-full" /><Skeleton className="h-28 w-full" />
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your dashboard" />
      ) : bookings.length === 0 ? (
        <EmptyState icon={Ticket} title="No bookings yet" action={<Button to="/app/events" icon={CalendarSearch}>Find an event</Button>}>
          When you book tickets, they'll show up here along with your next event.
        </EmptyState>
      ) : (
        <>
          <Figures stats={stats} />
          {upcoming[0] && <NextUp booking={upcoming[0]} />}
          {upcoming.length > 1 && (
            <section className="mt-8" aria-labelledby="more-upcoming">
              <h2 id="more-upcoming" className="mb-3 text-xl font-bold">Also coming up</h2>
              <ul className="divide-y divide-line rounded-panel border border-line bg-paper">
                {upcoming.slice(1, 4).map((b) => (
                  <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <Link to={`/app/bookings/${b._id}`} className="font-semibold underline-offset-4 hover:underline">{b.event.title}</Link>
                    <span className="tnum text-sm text-ink-soft">{formatDateTime(b.event.date)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="mt-8" aria-labelledby="recent">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="recent" className="text-xl font-bold">Recently booked</h2>
              <Link to="/app/bookings" className="text-sm font-semibold text-ultra underline-offset-4 hover:underline">All bookings</Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3">{recent.map((b) => <BookingCard key={b._id} booking={b} />)}</div>
          </section>
        </>
      )}
    </>
  );
}
