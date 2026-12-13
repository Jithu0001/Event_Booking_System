import { useMemo, useState } from "react";
import { SearchX, CalendarX } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import Button from "../../components/ui/Button";
import { TicketSkeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import EventCard from "../../components/events/EventCard";
import EventFilters from "../../components/events/EventFilters";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listEvents } from "../../api/eventsApi";
import { DEFAULT_FILTERS, PAGE_SIZE, filterEvents, paginate, uniqueVenues } from "../../utils/events";

export default function EventsPage() {
  useDocumentTitle("Events");
  const { data, error, loading, reload } = useAsync(listEvents, []);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const events = data ?? [];
  const venues = useMemo(() => uniqueVenues(events), [events]);
  const filtered = useMemo(() => filterEvents(events, filters), [events, filters]);
  const view = paginate(filtered, page, PAGE_SIZE);

  const onFilters = (next) => { setFilters(next); setPage(1); };
  const goTo = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      <PageHeader title="Find an event">Upcoming events you can book right now.</PageHeader>
      {!loading && !error && events.length > 0 && (
        <EventFilters filters={filters} onChange={onFilters} venues={venues} resultCount={filtered.length} />
      )}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading events">
          {Array.from({ length: 6 }, (_, i) => <TicketSkeleton key={i} />)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load events" />
      ) : events.length === 0 ? (
        <EmptyState icon={CalendarX} title="No events yet">There's nothing on sale at the moment. Check back soon.</EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState icon={SearchX} title="No events match" action={<Button variant="secondary" onClick={() => onFilters({ ...DEFAULT_FILTERS })}>Clear filters</Button>}>
          Try a different search, widen the dates, or include past events.
        </EmptyState>
      ) : (
        <>
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {view.items.map((e) => <li key={e._id} className="flex flex-col [&>article]:flex-1"><EventCard event={e} to={`/app/events/${e._id}`} /></li>)}
          </ul>
          <Pagination page={view.page} pages={view.pages} total={view.total} pageSize={PAGE_SIZE} onChange={goTo} />
        </>
      )}
    </>
  );
}
