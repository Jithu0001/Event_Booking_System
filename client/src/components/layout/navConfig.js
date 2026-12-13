import { BarChart3, CalendarPlus, CalendarRange, LayoutDashboard, Ticket, TicketCheck, Warehouse } from "lucide-react";

export const USER_NAV = [
  { to: "/app", label: "Dashboard", short: "Home", icon: LayoutDashboard, end: true },
  { to: "/app/events", label: "Events", short: "Events", icon: CalendarRange },
  { to: "/app/bookings", label: "My bookings", short: "Bookings", icon: Ticket },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview", short: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/events", label: "Manage events", short: "Events", icon: Warehouse, end: true },
  { to: "/admin/events/new", label: "Create event", short: "Create", icon: CalendarPlus },
  { to: "/admin/bookings", label: "Bookings", short: "Bookings", icon: TicketCheck },
  { to: "/admin/analytics", label: "Analytics", short: "Analytics", icon: BarChart3 },
];
