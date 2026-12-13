import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary: "bg-ultra text-white hover:bg-ultra-deep disabled:bg-line-strong",
  admit: "bg-admit text-ink hover:brightness-95 disabled:bg-line",
  secondary: "bg-paper text-ink border border-line-strong hover:bg-ultra-wash disabled:text-ink-mute",
  ghost: "text-ink-soft hover:bg-ultra-wash hover:text-ink",
  danger: "bg-stop text-white hover:brightness-90 disabled:bg-line-strong",
  "danger-ghost": "text-stop hover:bg-stop-wash",
};
const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

const Button = forwardRef(function Button(
  { variant = "primary", size = "md", loading = false, icon: Icon, to, className = "", children, disabled, type = "button", ...rest },
  ref
) {
  const cls = `inline-flex select-none items-center justify-center rounded-control font-semibold transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : Icon ? <Icon size={16} aria-hidden="true" /> : null}
      {children}
    </>
  );
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>;
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
});

export default Button;
