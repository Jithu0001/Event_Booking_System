import { CalendarCheck, CircleCheck, CircleX, Clock, Ban, TicketX, Flame } from "lucide-react";
import Badge from "./Badge";

const EVENT = {
  "on-sale": { tone: "go", label: "On sale", icon: CalendarCheck },
  low: { tone: "wait", label: "Few seats left", icon: Flame },
  "sold-out": { tone: "stop", label: "Sold out", icon: TicketX },
  ended: { tone: "mute", label: "Ended", icon: Clock },
};
const BOOKING = {
  upcoming: { tone: "go", label: "Confirmed · upcoming", icon: CalendarCheck },
  completed: { tone: "mute", label: "Completed", icon: CircleCheck },
  cancelled: { tone: "stop", label: "Cancelled", icon: CircleX },
  removed: { tone: "wait", label: "Event removed", icon: Ban },
};

export function EventStatusBadge({ state, className }) {
  const s = EVENT[state];
  return <Badge tone={s.tone} icon={s.icon} className={className}>{s.label}</Badge>;
}

export function BookingStatusBadge({ phase, className }) {
  const s = BOOKING[phase];
  return <Badge tone={s.tone} icon={s.icon} className={className}>{s.label}</Badge>;
}
