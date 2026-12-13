import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, History, LayoutDashboard, Mail, MapPin, Menu, Phone, Search, ShieldCheck, Ticket, Users, X, Zap } from "lucide-react";
import Reveal from "../components/landing/Reveal";
import useInView from "../hooks/useInView";
import useCountUp from "../hooks/useCountUp";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { homePathFor, useAuth } from "../context/AuthContext";
import { CATEGORY_LABEL, EVENT_TABS, LANDING_EVENTS } from "../data/landingEvents";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/caveat/index.css";
import "./landing.css";

const BRAND = "ADMIT";
const HERO_TITLE = "Admit";

function Brand({ onClick }) {
  return (
    <a href="#top" className="l-brand" onClick={onClick} aria-label={`${BRAND} home`}>
      <span className="l-brand-mark" aria-hidden="true"><Ticket size={18} strokeWidth={2.4} /></span>
      {BRAND}
    </a>
  );
}

/* ----------------------------------------------------------------- Navbar */
function Navbar({ authed, homePath }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const close = () => setOpen(false);
  return (
    <header className={`l-nav ${scrolled ? "is-scrolled" : ""}`}>
      <nav className="l-nav-bar" aria-label="Primary">
        <Brand onClick={close} />
        <div className="l-links">
          <a href="#top">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>
        </div>
        <div className="l-actions">
          {authed ? (
            <Link to={homePath} className="l-btn l-btn-primary"><LayoutDashboard size={16} aria-hidden="true" />Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="l-btn l-btn-glass l-hide-sm">Sign In</Link>
              <Link to="/register" className="l-btn l-btn-primary l-hide-sm">Get Started</Link>
            </>
          )}
          <button type="button" className="l-burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="l-sheet">
          <a href="#top" onClick={close}>Home</a>
          <a href="#events" onClick={close}>Explore Events</a>
          <a href="#about" onClick={close}>About</a>
          {!authed && (
            <>
              <Link to="/login" className="l-btn l-btn-glass" onClick={close}>Sign In</Link>
              <Link to="/register" className="l-btn l-btn-primary" onClick={close}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------- Hero */
function Hero({ ctaTo }) {
  const bg = useRef(null);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (bg.current) bg.current.style.transform = `translate3d(0, ${Math.min(window.scrollY, 1200) * 0.3}px, 0) scale(1.06)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="l-hero" id="top">
      <div className="l-hero-bg" ref={bg} aria-hidden="true" />
      <div className="l-hero-inner">
        <Reveal as="h1">{HERO_TITLE}</Reveal>
        <Reveal as="p" className="tagline" delay={150}>Live moments, <em>one ticket away.</em></Reveal>
        <Reveal delay={300}><Link to={ctaTo} className="l-btn l-btn-primary l-btn-lg">Find your event <ArrowRight size={18} aria-hidden="true" /></Link></Reveal>
      </div>
      <div className="l-scroll-hint" aria-hidden="true">Scroll<span /></div>
    </section>
  );
}

/* ------------------------------------------------------------------ Stats */
const STATS = [
  { end: 500, suffix: "+", label: "Events hosted" },
  { end: 48000, suffix: "+", label: "Tickets booked" },
  { end: 25, suffix: "", label: "Cities covered" },
  { end: 98, suffix: "%", label: "Happy attendees" },
];

function Stat({ end, suffix, label, start, delay }) {
  const value = useCountUp({ end, start, delay, duration: 2000 });
  return (
    <div className="l-stat">
      <div className="l-stat-num" aria-label={`${end.toLocaleString("en-IN")}${suffix}`}><span aria-hidden="true">{value.toLocaleString("en-IN")}{suffix}</span></div>
      <div className="l-stat-label">{label}</div>
    </div>
  );
}

function Stats() {
  const [ref, seen] = useInView({ threshold: 0.35, rootMargin: "0px" });
  return (
    <section className="l-stats" aria-label="admit in numbers">
      <div className="wrap">
        <Reveal><div className="l-stats-grid" ref={ref}>
          {STATS.map((s, i) => <Stat key={s.label} {...s} start={seen} delay={i * 180} />)}
        </div></Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- Events */
function EventsSection({ bookTo }) {
  const [tab, setTab] = useState("featured");
  const shown = LANDING_EVENTS.filter((e) => (tab === "music" || tab === "tech" || tab === "workshops" ? e.category === tab : e.tags.includes(tab)));
  return (
    <section className="l-section" id="events">
      <div className="wrap">
        <div className="l-head">
          <Reveal><span className="hand l-eyebrow">discover</span></Reveal>
          <Reveal as="h2" className="l-title" delay={80}>Find something <span className="serif">worth showing up for</span></Reveal>
          <Reveal as="p" className="l-lead" delay={160}>From sold-out stages to small rooms where ideas get started, browse what's happening near you.</Reveal>
        </div>
        <Reveal delay={200}>
          <div className="l-tabs" role="tablist" aria-label="Event categories">
            {EVENT_TABS.map((t) => (
              <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="events-panel" className="l-tab" onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
        </Reveal>
        <div className="l-events" role="tabpanel" id="events-panel" aria-labelledby={`tab-${tab}`} key={tab}>
          {shown.map((e, i) => (
            <article className="l-card" key={e.id} style={{ animationDelay: `${i * 70}ms` }}>
              <div className="l-card-img">
                <img src={e.image} alt="" loading="lazy" width="960" height="640" />
                <span className="l-chip">{CATEGORY_LABEL[e.category]}</span>
                <span className="l-price">{e.price}</span>
              </div>
              <div className="l-card-body">
                <h3>{e.title}</h3>
                <p className="l-meta"><CalendarDays size={16} aria-hidden="true" />{e.date} · {e.time}</p>
                <p className="l-meta"><MapPin size={16} aria-hidden="true" />{e.venue}</p>
                <Link to={bookTo} className="l-card-link" aria-label={`Get tickets for ${e.title}`}>Get tickets <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- How it works */
const STEPS = [
  { icon: Search, title: "Discover", text: "Find experiences that interest you." },
  { icon: Ticket, title: "Book", text: "Reserve your tickets easily." },
  { icon: Users, title: "Connect", text: "Meet people and enjoy the event." },
];

function HowItWorks() {
  return (
    <section className="l-section alt" id="about">
      <div className="wrap">
        <div className="l-head center">
          <Reveal><span className="hand l-eyebrow">three simple steps</span></Reveal>
          <Reveal as="h2" className="l-title" delay={80}>How {BRAND} <span className="serif">works</span></Reveal>
        </div>
        <div className="l-steps">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <Reveal className="l-step" key={title} delay={i * 160}>
              <span className="l-step-n" aria-hidden="true">0{i + 1}</span>
              <div className="l-icon"><Icon size={30} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- Why */
const FEATURES = [
  { icon: Ticket, title: "Simple ticket booking", text: "Pick an event, choose your seats and you're done in a few taps." },
  { icon: ShieldCheck, title: "Secure authentication", text: "Your account is protected with token-based sign-in." },
  { icon: Zap, title: "Instant booking confirmation", text: "Know your seats are yours the moment you book." },
  { icon: History, title: "Personal booking history", text: "Every ticket you've booked or cancelled, in one place." },
  { icon: LayoutDashboard, title: "Easy event management for administrators", text: "Create events, add seats and track bookings from one dashboard." },
];

function Why() {
  return (
    <section className="l-section">
      <div className="wrap l-why">
        <div className="l-head" style={{ marginBottom: 0 }}>
          <Reveal><span className="hand l-eyebrow">made for fans and organisers</span></Reveal>
          <Reveal as="h2" className="l-title" delay={80}>Why choose <span className="serif">{BRAND}?</span></Reveal>
          <Reveal as="p" className="l-lead" delay={160}>Everything you need to go from "I want to go" to "see you there", without the friction.</Reveal>
        </div>
        <div className="l-features">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <Reveal className="l-feature" key={title} delay={i * 110}>
              <div className="fi"><Icon size={22} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ CTA + footer */
function FinalCta({ joinTo }) {
  return (
    <section className="wrap" aria-labelledby="cta-title">
      <div className="l-cta">
        <Reveal as="h2" id="cta-title">Your next experience <span className="serif">starts here.</span></Reveal>
        <Reveal as="p" delay={120}>Find your people. Discover your next event.</Reveal>
        <Reveal delay={240}><Link to={joinTo} className="l-btn l-btn-primary l-btn-lg">Join {BRAND} <ArrowRight size={18} aria-hidden="true" /></Link></Reveal>
      </div>
    </section>
  );
}

const svgProps = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
const SOCIALS = [
  { label: "Instagram", icon: <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg> },
  { label: "X", icon: <svg {...svgProps}><path d="M4 4l16 16M20 4L4 20" /></svg> },
  { label: "LinkedIn", icon: <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3" /></svg> },
  { label: "YouTube", icon: <svg {...svgProps}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></svg> },
];

function Footer({ authed, homePath }) {
  return (
    <footer className="l-footer">
      <div className="wrap">
        <div className="l-foot-grid">
          <Reveal>
            <Brand />
            <p style={{ color: "var(--muted)", maxWidth: "22rem", marginTop: "1rem" }}>Find your people. Discover your next event.</p>
            <div className="l-social">
              {SOCIALS.map((s) => <a key={s.label} href="#top" aria-label={s.label}>{s.icon}</a>)}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <h4>Navigate</h4>
            <ul>
              <li><a href="#top">Home</a></li>
              <li><a href="#events">Explore Events</a></li>
              <li><a href="#about">About</a></li>
              {authed ? <li><Link to={homePath}>Dashboard</Link></li> : (<><li><Link to="/login">Sign In</Link></li><li><Link to="/register">Get Started</Link></li></>)}
            </ul>
          </Reveal>
          <Reveal delay={240}>
            <h4>Contact</h4>
            <ul>
              <li><Mail size={16} aria-hidden="true" /><a href="mailto:hello@admit.events">hello@admit.events</a></li>
              <li><Phone size={16} aria-hidden="true" /><a href="tel:+918000000000">+91 80000 00000</a></li>
              <li><MapPin size={16} aria-hidden="true" />Bengaluru, India</li>
            </ul>
          </Reveal>
        </div>
        <div className="l-legal"><span>© {new Date().getFullYear()} {BRAND}. All rights reserved.</span><span>Made for people who love live experiences.</span></div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------- Page */
export default function LandingPage() {
  useDocumentTitle("Discover events");
  const { user, isAuthenticated } = useAuth();
  const homePath = homePathFor(user);
  const eventsTo = isAuthenticated ? "/app/events" : "/login";

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";
    return () => { html.style.scrollBehavior = prev; };
  }, []);

  return (
    <div className="landing">
      <Navbar authed={isAuthenticated} homePath={homePath} />
      <main>
        <Hero ctaTo={isAuthenticated ? "/app/events" : "/register"} />
        <Stats />
        <EventsSection bookTo={eventsTo} />
        <HowItWorks />
        <Why />
        <FinalCta joinTo={isAuthenticated ? homePath : "/register"} />
      </main>
      <Footer authed={isAuthenticated} homePath={homePath} />
    </div>
  );
}
