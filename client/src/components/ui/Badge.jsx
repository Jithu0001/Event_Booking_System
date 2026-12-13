const TONES = {
  go: "bg-go-wash text-go",
  stop: "bg-stop-wash text-stop",
  wait: "bg-wait-wash text-wait",
  ultra: "bg-ultra-wash text-ultra",
  mute: "bg-canvas text-ink-soft border border-line",
};

export default function Badge({ tone = "mute", icon: Icon, children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]} ${className}`}>
      {Icon && <Icon size={12} aria-hidden="true" />}
      {children}
    </span>
  );
}
