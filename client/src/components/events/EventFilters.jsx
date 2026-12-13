import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import SearchBar from "../ui/SearchBar";
import FormField from "../ui/FormField";
import Button from "../ui/Button";
import { DEFAULT_FILTERS } from "../../utils/events";

const SORTS = [
  ["soonest", "Soonest first"],
  ["latest", "Latest first"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["seats-desc", "Most seats left"],
  ["name-asc", "Name A–Z"],
];

export function activeFilterCount(f) {
  return ["venue", "from", "to", "maxPrice"].filter((k) => f[k] !== "").length + (f.availableOnly ? 1 : 0) + (f.includePast ? 1 : 0);
}

export default function EventFilters({ filters, onChange, venues, resultCount }) {
  const [open, setOpen] = useState(false);
  const set = (patch) => onChange({ ...filters, ...patch });
  const count = activeFilterCount(filters);
  const dirty = count > 0 || filters.q || filters.sort !== DEFAULT_FILTERS.sort;

  return (
    <section aria-label="Search and filter events" className="mb-6 rounded-panel border border-line bg-paper p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBar className="flex-1" value={filters.q} onChange={(q) => set({ q })} placeholder="Search by event name, code or venue" label="Search events" />
        <div className="flex gap-2">
          <div className="flex-1 sm:w-48">
            <label htmlFor="sort" className="sr-only">Sort events</label>
            <select id="sort" value={filters.sort} onChange={(e) => set({ sort: e.target.value })} className="h-11 w-full rounded-control border border-line-strong bg-paper px-3 focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <Button variant="secondary" icon={SlidersHorizontal} className="h-11" aria-expanded={open} aria-controls="filter-panel" onClick={() => setOpen((o) => !o)}>
            Filters{count > 0 && <span className="tnum ml-1 rounded-full bg-admit px-1.5 text-xs font-bold text-ink">{count}</span>}
          </Button>
        </div>
      </div>

      {open && (
        <div id="filter-panel" className="mt-4 animate-fade border-t border-line pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField as="select" label="Venue" value={filters.venue} onChange={(e) => set({ venue: e.target.value })}>
              <option value="">All venues</option>
              {venues.map((v) => <option key={v} value={v}>{v}</option>)}
            </FormField>
            <FormField label="From date" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} />
            <FormField label="To date" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} />
            <FormField label="Max ticket price" type="number" inputMode="decimal" min="0" placeholder="No limit" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" className="h-4 w-4 accent-ultra" checked={filters.availableOnly} onChange={(e) => set({ availableOnly: e.target.checked })} />
              Hide sold-out events
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" className="h-4 w-4 accent-ultra" checked={filters.includePast} onChange={(e) => set({ includePast: e.target.checked })} />
              Include past events
            </label>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="tnum text-sm text-ink-soft" role="status">{resultCount} {resultCount === 1 ? "event" : "events"}</p>
        {dirty && (
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => onChange({ ...DEFAULT_FILTERS })}>Reset</Button>
        )}
      </div>
    </section>
  );
}
