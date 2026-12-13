import { Link } from "react-router-dom";
import Logo from "../components/brand/Logo";
import EventCover from "../components/events/EventCover";

// Decorative ticket for the sign-in screens. It is brand artwork, not event data.
function HeroTicket() {
  return (
    <div className="relative mx-auto w-full max-w-md -rotate-3" aria-hidden="true">
      <div className="ticket !grid-cols-[1fr_6.5rem] [--stub:6.5rem]">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-tl-[calc(var(--radius-ticket)-1px)]">
            <EventCover event={{ eventCode: "ADMIT-01", title: "Admit one" }} className="h-40" />
          </div>
          <div className="p-5">
            <p className="font-display text-3xl font-extrabold leading-none">Admit one</p>
            <p className="mt-2 text-ink-soft">Your seat, held the moment you book.</p>
          </div>
        </div>
        <div className="ticket-stub flex items-center justify-center p-3">
          <div className="flex h-full w-full flex-col justify-center gap-1">
            {[5, 2, 4, 1, 3, 5, 2, 4, 1, 3, 2, 5].map((h, i) => <span key={i} className="block rounded-full bg-ink" style={{ height: `${h + 1}px` }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <Logo tone="light" />
        <div>
          <div className="[--notch-bg:var(--color-ink)] [--notch-border:var(--color-ink)]"><HeroTicket /></div>
          <h2 className="mt-14 max-w-md text-4xl font-bold leading-tight">Book your seat at the next event.</h2>
          <p className="mt-3 max-w-md text-white/70">Browse upcoming events, choose your tickets, and keep every booking in one place.</p>
        </div>
        <span className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-ultra/60" aria-hidden="true" />
      </section>
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md animate-rise">
          <Link to="/login" className="mb-10 inline-block lg:hidden" aria-label="Admit"><Logo /></Link>
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-ink-soft">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
