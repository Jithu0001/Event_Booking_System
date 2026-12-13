// Admit's mark: a ticket with the side notches punched out and a yellow punch hole.
export function LogoMark({ size = 32, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        fill="#2C35E3"
        fillRule="evenodd"
        d="M6 5h20a3 3 0 0 1 3 3v4.2a3.8 3.8 0 0 0 0 7.6V24a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4.2a3.8 3.8 0 0 0 0-7.6V8a3 3 0 0 1 3-3Z"
      />
      <circle cx="16" cy="16" r="3.4" fill="#FFCE3A" />
    </svg>
  );
}

export default function Logo({ tone = "dark", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className={`font-display text-[1.35rem] font-bold tracking-tight ${tone === "light" ? "text-white" : "text-ink"}`}>
        Admit
      </span>
    </span>
  );
}
