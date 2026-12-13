import { useMemo } from "react";

// The API has no image field, so each event gets a cover generated from its own
// code and title. The same event always gets the same artwork.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCHEMES = [
  ["#2C35E3", "#FFCE3A", "#172044"],
  ["#172044", "#2C35E3", "#FFCE3A"],
  ["#FFCE3A", "#172044", "#2C35E3"],
  ["#12805C", "#FFCE3A", "#172044"],
  ["#C92A4B", "#FFCE3A", "#172044"],
  ["#E9EAFC", "#2C35E3", "#172044"],
];

export function buildCover(seedText) {
  const r = rng(hash(seedText || "event"));
  const [bg, a, b] = SCHEMES[Math.floor(r() * SCHEMES.length)];
  const kind = ["rings", "stripes", "tiles"][Math.floor(r() * 3)];
  const shapes = [];
  if (kind === "rings") {
    const cx = 40 + r() * 120, cy = 30 + r() * 40;
    for (let i = 5; i >= 1; i--) shapes.push({ t: "c", cx, cy, r: i * 16, fill: i % 2 ? a : b });
  } else if (kind === "stripes") {
    const w = 12 + Math.floor(r() * 10);
    for (let x = -100; x < 300; x += w * 2) shapes.push({ t: "p", d: `M${x} 110 L${x + w} 110 L${x + w + 60} -10 L${x + 60} -10Z`, fill: Math.floor(x / (w * 2)) % 3 ? a : b });
  } else {
    for (let i = 0; i < 8; i++) {
      const x = i * 25, flip = r() > 0.5;
      shapes.push({ t: "p", d: flip ? `M${x} 0 H${x + 25} V25 A25 25 0 0 1 ${x} 0Z` : `M${x} 50 H${x + 25} V75 A25 25 0 0 0 ${x} 50Z`, fill: r() > 0.5 ? a : b });
      shapes.push({ t: "c", cx: x + 12.5, cy: 12.5 + (i % 2) * 50 + 25, r: 9, fill: i % 2 ? b : a });
    }
  }
  return { bg, shapes };
}

export default function EventCover({ event, className = "" }) {
  const cover = useMemo(() => buildCover(`${event.eventCode}${event.title}`), [event.eventCode, event.title]);
  return (
    <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Artwork for ${event.title}`} className={`block w-full ${className}`}>
      <rect width="200" height="100" fill={cover.bg} />
      {cover.shapes.map((s, i) => s.t === "c"
        ? <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
        : <path key={i} d={s.d} fill={s.fill} />)}
    </svg>
  );
}
