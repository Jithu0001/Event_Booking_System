import { NavLink } from "react-router-dom";

export default function MobileNav({ items }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto flex max-w-xl">
        {items.map(({ to, short, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) => `relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${isActive ? "text-white" : "text-white/60"}`}
            >
              {({ isActive }) => (
                <>
                  <span aria-hidden="true" className={`absolute top-0 h-1 w-8 rounded-b-full bg-admit ${isActive ? "opacity-100" : "opacity-0"}`} />
                  <Icon size={20} aria-hidden="true" />
                  {short}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
