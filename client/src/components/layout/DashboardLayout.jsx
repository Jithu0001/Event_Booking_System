import { Outlet, Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import ProfileMenu from "./ProfileMenu";
import Logo from "../brand/Logo";
import { ADMIN_NAV, USER_NAV } from "./navConfig";
import { homePathFor, useAuth } from "../../context/AuthContext";

export default function DashboardLayout({ variant }) {
  const { user } = useAuth();
  const items = variant === "admin" ? ADMIN_NAV : USER_NAV;
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-control bg-admit px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Sidebar items={items} label={variant === "admin" ? "Admin console" : undefined} />
      <div className="lg:pl-64">
        <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-canvas/90 px-4 backdrop-blur sm:px-8">
          <Link to={homePathFor(user)} className="lg:hidden" aria-label="Admit home"><Logo /></Link>
          <span className="hidden text-sm text-ink-soft lg:block">
            {variant === "admin" ? "Admin console" : `Hello, ${user?.name?.split(" ")[0] ?? "there"}`}
          </span>
          <ProfileMenu />
        </div>
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl animate-rise px-4 pb-28 pt-6 sm:px-8 lg:pb-12 lg:pt-8">
          <Outlet />
        </main>
      </div>
      <MobileNav items={items} />
    </div>
  );
}
