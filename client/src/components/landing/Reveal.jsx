import useInView from "../../hooks/useInView";

// Scroll-triggered reveal: starts lower, blurred and transparent, then rises into place.
// Give siblings increasing `delay` values (ms) to stagger them.
export default function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} className={`reveal ${seen ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
