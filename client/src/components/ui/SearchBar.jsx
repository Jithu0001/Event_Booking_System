import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Search", label = "Search", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor="search-input" className="sr-only">{label}</label>
      <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" aria-hidden="true" />
      <input
        id="search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-control border border-line-strong bg-paper pl-10 pr-10 text-ink placeholder:text-ink-mute/70 focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button onClick={() => onChange("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-control text-ink-mute hover:bg-ultra-wash hover:text-ink">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
