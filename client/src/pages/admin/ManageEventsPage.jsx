import { useMemo, useState } from "react";
import { CalendarPlus, CalendarX, Eye, Pencil, Plus, SearchX, Trash2 } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import SearchBar from "../../components/ui/SearchBar";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { EventStatusBadge } from "../../components/ui/StatusBadge";
import EventDetailsDialog from "../../components/events/EventDetailsDialog";
import AddSeatsDialog from "../../components/events/AddSeatsDialog";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useToast } from "../../context/ToastContext";
import { deleteEvent, listEvents } from "../../api/eventsApi";
import { eventState, paginate, soldSeats, sortEvents, uniqueVenues } from "../../utils/events";
import { formatCurrency, formatDateTime } from "../../utils/format";
import { parseApiError } from "../../utils/errors";

const SIZE = 10;
const STATUS = [["all", "All events"], ["upcoming", "Upcoming"], ["sold-out", "Sold out"], ["ended", "Ended"]];
const SORTS = [["latest", "Date: newest"], ["soonest", "Date: oldest"], ["name-asc", "Name A–Z"], ["price-desc", "Price: high to low"], ["price-asc", "Price: low to high"], ["seats-desc", "Most seats left"]];

export default function ManageEventsPage() {
  useDocumentTitle("Manage events");
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(listEvents, []);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [venue, setVenue] = useState("");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [addingSeats, setAddingSeats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const events = data ?? [];
  const venues = useMemo(() => uniqueVenues(events), [events]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = events.filter((e) => {
      const st = eventState(e);
      if (status === "upcoming" && (st === "ended")) return false;
      if (status === "sold-out" && st !== "sold-out") return false;
      if (status === "ended" && st !== "ended") return false;
      if (venue && e.venue !== venue) return false;
      return !needle || `${e.title} ${e.eventCode} ${e.venue}`.toLowerCase().includes(needle);
    });
    return sortEvents(list, sort);
  }, [events, q, status, venue, sort]);
  const view = paginate(filtered, page, SIZE);
  const touch = (fn) => (v) => { fn(v); setPage(1); };

  const confirmDelete = async () => {
    setBusy(true);
    setDeleteError("");
    try {
      await deleteEvent(deleting._id);
      toast.success(`Deleted ${deleting.title}.`);
      setDeleting(null);
      setViewing(null);
      await reload({ silent: true });
    } catch (e) {
      const { message } = parseApiError(e);
      setDeleteError(message);
      toast.error(`Couldn't delete the event. ${message}`);
    } finally {
      setBusy(false);
    }
  };

  const sel = "h-11 rounded-control border border-line-strong bg-paper px-3 focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25";
  const askDelete = (e) => { setDeleteError(""); setDeleting(e); };

  const actions = (e) => (
    <div className="flex items-center justify-end gap-1">
      <Button variant="ghost" size="sm" icon={Eye} onClick={() => setViewing(e)} aria-label={`View details for ${e.title}`}>View</Button>
      {eventState(e) !== "ended" && <Button variant="ghost" size="sm" icon={Plus} onClick={() => setAddingSeats(e)} aria-label={`Add seats to ${e.title}`}>Add seats</Button>}
      <Button variant="ghost" size="sm" icon={Pencil} to={`/admin/events/${e._id}/edit`} aria-label={`Edit ${e.title}`}>Edit</Button>
      <Button variant="danger-ghost" size="sm" icon={Trash2} onClick={() => askDelete(e)} aria-label={`Delete ${e.title}`}>Delete</Button>
    </div>
  );

  return (
    <>
      <PageHeader title="Manage events" actions={<Button to="/admin/events/new" icon={CalendarPlus}>Create event</Button>}>
        Edit details, adjust seats, or remove events.
      </PageHeader>

      {loading ? <RowsSkeleton rows={6} /> : error ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load events" />
      ) : events.length === 0 ? (
        <EmptyState icon={CalendarX} title="No events yet" action={<Button to="/admin/events/new">Create your first event</Button>}>Events you create will be listed here.</EmptyState>
      ) : (
        <>
          <div className="mb-5 grid gap-3 rounded-panel border border-line bg-paper p-4 md:grid-cols-[1fr_auto_auto_auto]">
            <SearchBar value={q} onChange={touch(setQ)} placeholder="Search by name, code or venue" label="Search events" />
            <div><label htmlFor="f-status" className="sr-only">Status</label><select id="f-status" className={`${sel} w-full`} value={status} onChange={(e) => touch(setStatus)(e.target.value)}>{STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><label htmlFor="f-venue" className="sr-only">Venue</label><select id="f-venue" className={`${sel} w-full`} value={venue} onChange={(e) => touch(setVenue)(e.target.value)}><option value="">All venues</option>{venues.map((v) => <option key={v} value={v}>{v}</option>)}</select></div>
            <div><label htmlFor="f-sort" className="sr-only">Sort</label><select id="f-sort" className={`${sel} w-full`} value={sort} onChange={(e) => touch(setSort)(e.target.value)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          </div>
          <p className="tnum mb-3 text-sm text-ink-soft" role="status">{filtered.length} {filtered.length === 1 ? "event" : "events"}</p>

          {filtered.length === 0 ? (
            <EmptyState icon={SearchX} title="No events match" action={<Button variant="secondary" onClick={() => { setQ(""); setStatus("all"); setVenue(""); setPage(1); }}>Clear filters</Button>}>Try a different search or filter.</EmptyState>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-panel border border-line bg-paper lg:block">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Events</caption>
                  <thead className="border-b border-line bg-canvas/60 text-ink-soft">
                    <tr>{["Event", "Date and time", "Price", "Seats sold", "Status", ""].map((h, i) => <th key={i} scope="col" className={`px-4 py-3 font-semibold ${i === 2 || i === 3 ? "text-right" : ""}`}>{h || <span className="sr-only">Actions</span>}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {view.items.map((e) => (
                      <tr key={e._id} className="hover:bg-ultra-wash/40">
                        <td className="px-4 py-3"><button className="text-left font-semibold underline-offset-4 hover:underline" onClick={() => setViewing(e)}>{e.title}</button><div className="tnum text-xs text-ink-mute">{e.eventCode}, {e.venue}</div></td>
                        <td className="tnum px-4 py-3 text-ink-soft">{formatDateTime(e.date)}</td>
                        <td className="tnum px-4 py-3 text-right">{formatCurrency(e.price)}</td>
                        <td className="tnum px-4 py-3 text-right">{soldSeats(e)} / {e.totalSeats}</td>
                        <td className="px-4 py-3"><EventStatusBadge state={eventState(e)} /></td>
                        <td className="px-2 py-2">{actions(e)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="space-y-3 lg:hidden">
                {view.items.map((e) => (
                  <li key={e._id} className="rounded-panel border border-line bg-paper p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0"><p className="font-bold">{e.title}</p><p className="tnum text-sm text-ink-soft">{formatDateTime(e.date)}</p><p className="text-sm text-ink-soft">{e.venue}</p></div>
                      <EventStatusBadge state={eventState(e)} />
                    </div>
                    <p className="tnum mt-3 text-sm text-ink-soft">{formatCurrency(e.price)} per ticket, {soldSeats(e)} of {e.totalSeats} sold</p>
                    <div className="mt-3 border-t border-dashed border-line-strong pt-2">{actions(e)}</div>
                  </li>
                ))}
              </ul>
              <Pagination page={view.page} pages={view.pages} total={view.total} pageSize={SIZE} onChange={setPage} />
            </>
          )}
        </>
      )}

      <EventDetailsDialog event={viewing} onClose={() => setViewing(null)} onDelete={askDelete} onAddSeats={setAddingSeats} />
      <AddSeatsDialog
        event={addingSeats}
        onClose={() => setAddingSeats(null)}
        onAdded={async (updated) => { setViewing((v) => (v && v._id === updated._id ? updated : v)); await reload({ silent: true }); }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy}
        tone="danger"
        title="Delete this event?"
        confirmLabel="Delete event"
        cancelLabel="Keep event"
      >
        {deleting && (
          <>
            <p><strong className="text-ink">{deleting.title}</strong> will be removed for everyone.</p>
            {soldSeats(deleting) > 0 && (
              <p className="mt-2 rounded-control bg-wait-wash px-3 py-2 text-wait">
                {soldSeats(deleting)} {soldSeats(deleting) === 1 ? "ticket has" : "tickets have"} been sold. Those bookings will stay in customers' accounts and show as "Event removed".
              </p>
            )}
            {deleteError && <p role="alert" className="mt-2 font-medium text-stop">{deleteError}</p>}
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
