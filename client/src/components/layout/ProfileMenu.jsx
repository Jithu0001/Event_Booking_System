import { LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useDisclosure from "../../hooks/useDisclosure";

const initials = (name = "") => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { open, ref, toggle, setOpen } = useDisclosure();

  const signOut = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-full border border-line-strong bg-paper py-1 pl-1 pr-3 hover:bg-ultra-wash"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ultra text-sm font-bold text-white">{initials(user?.name)}</span>
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user?.name}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-64 animate-pop rounded-panel border border-line bg-paper p-1.5 shadow-xl shadow-ink/10">
          <div className="flex items-start gap-3 px-3 py-2.5">
            <UserRound size={18} className="mt-0.5 text-ink-mute" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.name}</p>
              <p className="truncate text-sm text-ink-soft">{user?.email}</p>
              <p className="mt-1 text-sm text-ink-mute">{user?.role === "admin" ? "Administrator" : "Customer"}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-line" />
          <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left font-medium text-stop hover:bg-stop-wash">
            <LogOut size={18} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
