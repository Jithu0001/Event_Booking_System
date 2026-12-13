import { forwardRef, useId } from "react";

const base =
  "w-full rounded-control border bg-paper px-3 text-ink placeholder:text-ink-mute/70 transition-colors focus:border-ultra focus:outline-none focus:ring-2 focus:ring-ultra/25 disabled:bg-canvas disabled:text-ink-mute";

export const FormField = forwardRef(function FormField(
  { label, error, hint, as = "input", className = "", suffix, id: idProp, children, ...rest },
  ref
) {
  const auto = useId();
  const id = idProp || auto;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const Tag = as;
  const size = as === "textarea" ? "py-2.5 min-h-28" : "h-11";
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <Tag
          ref={ref}
          id={id}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`${base} ${size} ${error ? "border-stop" : "border-line-strong"} ${suffix ? "pr-11" : ""}`}
          {...rest}
        >
          {children}
        </Tag>
        {suffix && <div className="absolute inset-y-0 right-1 flex items-center">{suffix}</div>}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-mute">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-stop">{error}</p>}
    </div>
  );
});

export default FormField;
