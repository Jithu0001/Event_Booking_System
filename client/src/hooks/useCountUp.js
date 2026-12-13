import { useEffect, useRef, useState } from "react";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Counts 0 -> end with smooth interpolation once `start` becomes true. Runs once per mount.
export default function useCountUp({ end, start, duration = 1800, delay = 0 }) {
  const [value, setValue] = useState(0);
  const ran = useRef(false);
  useEffect(() => {
    if (!start || ran.current) return undefined;
    ran.current = true;
    let raf;
    const timer = setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        setValue(end * easeOutCubic(p));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); ran.current = false; };
  }, [start, end, duration, delay]);
  return Math.round(value);
}
