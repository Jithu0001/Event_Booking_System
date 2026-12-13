import { useMemo, useState } from "react";
import { Info, Ticket } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import SearchBar from "../../components/ui/SearchBar";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import BookingTable from "../../components/bookings/BookingTable";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listMyBookings } from "../../api/bookingsApi";
import { bookingPhase, bookingStats, sortBookingsNewest } from "../../utils/events";

const TABS = [
  ["all", "All"],
  ["upcoming", "Upcoming"],
  ["past", "Past"],
  ["cancelled", "Cancelled"],
];
const inTab = (tab, phase) =>
  tab === "all" || (tab === "upcoming" && phase === "upcoming") || (tab === "past" && (phase === "completed" || phase === "removed")) || (tab === "cancelled" && phase === "cancelled");

export default function MyBookingsPage() {
  useDocumentTitle("My bookings");
  const { data, error, loading, reload } = useAsync(listMyBookings, []);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  const bookings = useMemo(() => sortBookingsNewest(data ?? []), [data]);
  const stats = bookingStats(bookings);
  const counts = { all: stats.total, upcoming: stats.upcoming, past: stats.completed + stats.removed, cancelled: stats.cancelled };
  const shown = bookings.filter((b) => {
    if (!inTab(tab, bookingPhase(b))) return false;
    const needle = q.trim().toLowerCase();
    return !needle || (b.event?.title || "").toLowerCase().includes(needle) || b._id.toLowerCase().includes(needle);
  });

  return (
    <>
      <PageHeader title="My bookings">Every ticket you've booked, newest first.</PageHeader>
      {loading ? <RowsSkeleton /> : error ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your bookings" />
      ) : bookings.length === 0 ? (
        <EmptyState icon={Ticket} title="You haven't booked anything yet" action={<Button to="/app/events">Find an event</Button>}>
          Tickets you book will be listed here.
        </EmptyState>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Filter bookings" className="flex gap-1 overflow-x-auto rounded-control border border-line bg-paper p-1">
              {TABS.map(([key, label]) => (
                <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                  className={`whitespace-nowrap rounded-[0.35rem] px-3 py-1.5 text-sm font-semibold transition-colors ${tab === key ? "bg-ink text-white" : "text-ink-soft hover:bg-ultra-wash"}`}>
                  {label} <span className="tnum opacity-70">{counts[key]}</span>
                </button>
              ))}
            </div>
            <SearchBar className="sm:w-72" value={q} onChange={setQ} placeholder="Search by event or reference" label="Search bookings" />
          </div>
          {shown.length === 0 ? (
            <EmptyState icon={Ticket} title="No bookings in this view" action={<Button variant="secondary" onClick={() => { setTab("all"); setQ(""); }}>Show all bookings</Button>}>
              Try another tab or clear your search.
            </EmptyState>
          ) : <BookingTable bookings={shown} />}
          {stats.upcoming > 0 && (
            <p className="mt-5 flex items-start gap-2 text-sm text-ink-soft">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              Open an upcoming booking to cancel it before the event starts.
            </p>
          )}
        </>
      )}
    </>
  );
}
