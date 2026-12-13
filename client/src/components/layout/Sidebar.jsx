import { NavLink } from "react-router-dom";
import Logo from "../brand/Logo";

export default function Sidebar({ items, label }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-ink px-4 py-6 lg:flex">
      <div className="px-2"><Logo tone="light" /></div>
      {label && <p className="mt-1 px-2 pl-[2.6rem] text-sm text-white/60">{label}</p>}
      <nav aria-label="Main" className="mt-8 flex flex-1 flex-col gap-1">
        {items.map(({ to, label: text, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-control px-3 py-2.5 text-[0.95rem] font-medium transition-colors ${
                isActive ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span aria-hidden="true" className={`absolute -left-4 h-5 w-1.5 rounded-r-full bg-admit transition-opacity ${isActive ? "opacity-100" : "opacity-0"}`} />
                <Icon size={19} aria-hidden="true" />
                {text}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
