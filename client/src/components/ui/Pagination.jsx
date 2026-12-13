import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, total, pageSize, onChange }) {
  if (pages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = "grid h-9 min-w-9 place-items-center rounded-control px-2 text-sm font-semibold transition-colors";
  const window = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) window.push(p);
    else if (window[window.length - 1] !== "…") window.push("…");
  }
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="tnum text-sm text-ink-soft">Showing {from}–{to} of {total}</p>
      <div className="flex items-center gap-1">
        <button className={`${btn} text-ink-soft hover:bg-ultra-wash disabled:opacity-40`} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft size={18} />
        </button>
        {window.map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-1 text-ink-mute" aria-hidden="true">…</span>
          ) : (
            <button key={p} onClick={() => onChange(p)} aria-current={p === page ? "page" : undefined} aria-label={`Page ${p}`}
              className={`${btn} tnum ${p === page ? "bg-ink text-white" : "text-ink-soft hover:bg-ultra-wash"}`}>
              {p}
            </button>
          )
        )}
        <button className={`${btn} text-ink-soft hover:bg-ultra-wash disabled:opacity-40`} disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
}
