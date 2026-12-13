import { CircleAlert, RefreshCw } from "lucide-react";
import Button from "./Button";

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-start rounded-panel border border-dashed border-line-strong bg-paper/60 px-6 py-10 sm:items-center sm:text-center">
      {Icon && (
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-admit-wash text-ink">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="mt-1.5 max-w-md text-ink-soft">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "We couldn't load this" }) {
  return (
    <div role="alert" className="rounded-panel border border-stop/30 bg-stop-wash px-6 py-8">
      <div className="flex items-start gap-3">
        <CircleAlert className="mt-0.5 shrink-0 text-stop" size={20} aria-hidden="true" />
        <div>
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-ink-soft">{error?.message || "Something went wrong."}</p>
          {onRetry && (
            <Button variant="secondary" size="sm" icon={RefreshCw} className="mt-4" onClick={() => onRetry()}>
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
