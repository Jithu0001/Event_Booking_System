import { useMemo, useState } from "react";
import { Info, TicketX } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import SearchBar from "../../components/ui/SearchBar";
import Pagination from "../../components/ui/Pagination";
import Button from "../../components/ui/Button";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { EventStatusBadge } from "../../components/ui/StatusBadge";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listEvents } from "../../api/eventsApi";
import { eventState, paginate, sellThrough, soldSeats } from "../../utils/events";
import { formatCurrency, formatDateTime } from "../../utils/format";

const SIZE = 10;
const SORTS = {
  sold: (a, b) => soldSeats(b) - soldSeats(a),
  rate: (a, b) => sellThrough(b) - sellThrough(a),
  date: (a, b) => new Date(a.date) - new Date(b.date),
  name: (a, b) => a.title.localeCompare(b.title),
};

export default function BookingsPage() {
  useDocumentTitle("Bookings");
  const { data, error, loading, reload } = useAsync(listEvents, []);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("sold");
  const [page, setPage] = useState(1);

  const events = data ?? [];
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return events.filter((e) => !needle || `${e.title} ${e.eventCode}`.toLowerCase().includes(needle)).sort(SORTS[sort]);
  }, [events, q, sort]);
  const view = paginate(rows, page, SIZE);

  return (
    <>
      <PageHeader title="Bookings">Tickets sold for each event, based on its seat count.</PageHeader>
      <aside className="mb-6 flex items-start gap-3 rounded-panel border border-line bg-paper px-4 py-4 text-sm text-ink-soft">
        <Info size={18} className="mt-0.5 shrink-0 text-ultra" aria-hidden="true" />
        <p>The API only lets each person read their own bookings, so individual bookings, customer details and cancellations can't be listed here yet. Sales below are worked out from seats sold (total seats minus seats available).</p>
      </aside>
      {loading ? <RowsSkeleton rows={6} /> : error ? <ErrorState error={error} onRetry={reload} title="We couldn't load sales" /> : events.length === 0 ? (
        <EmptyState icon={TicketX} title="No events yet" action={<Button to="/admin/events/new">Create an event</Button>}>Sales appear here once you've created events.</EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <SearchBar className="flex-1" value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search by event name or code" label="Search events" />
            <div className="sm:w-56">
              <label htmlFor="sales-sort" className="sr-only">Sort</label>
              <select id="sales-sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="h-11 w-full rounded-control border border-line-strong bg-paper px-3 focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25">
                <option value="sold">Most tickets sold</option><option value="rate">Highest sell-through</option><option value="date">Date, soonest first</option><option value="name">Name A–Z</option>
              </select>
            </div>
          </div>
          {rows.length === 0 ? <EmptyState title="No events match your search" action={<Button variant="secondary" onClick={() => setQ("")}>Clear search</Button>} /> : (
            <>
              <div className="overflow-x-auto rounded-panel border border-line bg-paper">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <caption className="sr-only">Ticket sales by event</caption>
                  <thead className="border-b border-line bg-canvas/60 text-ink-soft"><tr>
                    {["Event", "Date and time", "Sold", "Left", "Sell-through", "Status"].map((h, i) => <th key={h} scope="col" className={`px-4 py-3 font-semibold ${i === 2 || i === 3 ? "text-right" : ""}`}>{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-line">
                    {view.items.map((e) => (
                      <tr key={e._id}>
                        <td className="px-4 py-3"><Link to={`/admin/events/${e._id}/edit`} className="font-semibold underline-offset-4 hover:underline">{e.title}</Link><div className="tnum text-xs text-ink-mute">{e.eventCode}, {formatCurrency(e.price)} per ticket</div></td>
                        <td className="tnum px-4 py-3 text-ink-soft">{formatDateTime(e.date)}</td>
                        <td className="tnum px-4 py-3 text-right font-semibold">{soldSeats(e)}</td>
                        <td className="tnum px-4 py-3 text-right text-ink-soft">{e.availableSeats}</td>
                        <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-24 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-ultra" style={{ width: `${Math.round(sellThrough(e) * 100)}%` }} /></div><span className="tnum text-ink-soft">{Math.round(sellThrough(e) * 100)}%</span></div></td>
                        <td className="px-4 py-3"><EventStatusBadge state={eventState(e)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={view.page} pages={view.pages} total={view.total} pageSize={SIZE} onChange={setPage} />
            </>
          )}
        </>
      )}
    </>
  );
}
