import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../../components/ui/States";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listEvents } from "../../api/eventsApi";
import { isPast, sellThrough, soldSeats } from "../../utils/events";

const INK = "#172044", ULTRA = "#2C35E3", ADMIT = "#FFCE3A", LINE = "#d3d8e8";
const clip = (s, n = 18) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function buildAnalytics(events, now = Date.now()) {
  const upcoming = events.filter((e) => !isPast(e, now)).sort((a, b) => new Date(a.date) - new Date(b.date));
  const seats = upcoming.slice(0, 8).map((e) => ({ name: clip(e.title), sold: soldSeats(e), left: e.availableSeats }));
  const rate = [...events].sort((a, b) => sellThrough(b) - sellThrough(a)).slice(0, 8).map((e) => ({ name: clip(e.title), rate: Math.round(sellThrough(e) * 100) }));
  const byMonth = new Map();
  events.forEach((e) => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    byMonth.set(key, (byMonth.get(key) || 0) + 1);
  });
  const months = [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, events]) => ({
    name: new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(new Date(`${key}-01T00:00:00`)),
    events,
  }));
  return { seats, rate, months };
}

function ChartCard({ title, note, height = 280, children, empty }) {
  return (
    <section className="rounded-panel border border-line bg-paper p-5" aria-label={title}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-4 text-sm text-ink-soft">{note}</p>
      {empty ? <p className="py-10 text-ink-soft">{empty}</p> : <div style={{ height }}>{children}</div>}
    </section>
  );
}

export default function AnalyticsPage() {
  useDocumentTitle("Analytics");
  const { data, error, loading, reload } = useAsync(listEvents, []);
  const stats = useMemo(() => buildAnalytics(data ?? []), [data]);
  const tip = { contentStyle: { border: `1px solid ${LINE}`, borderRadius: 8, fontSize: 13 } };

  return (
    <>
      <PageHeader title="Analytics">How seats are filling across your events.</PageHeader>
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2" role="status" aria-label="Loading analytics"><Skeleton className="h-80" /><Skeleton className="h-80" /><Skeleton className="h-80 lg:col-span-2" /></div>
      ) : error ? <ErrorState error={error} onRetry={reload} title="We couldn't load analytics" /> : (data ?? []).length === 0 ? (
        <EmptyState icon={BarChart3} title="Nothing to chart yet" action={<Button to="/admin/events/new">Create an event</Button>}>Charts appear once you have events.</EmptyState>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Seats for the next events" note="Sold and still open, for the next eight upcoming events." empty={stats.seats.length === 0 ? "No upcoming events." : null}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.seats} margin={{ left: -12, right: 8 }}>
                <CartesianGrid vertical={false} stroke={LINE} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: INK }} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 12, fill: INK }} allowDecimals={false} />
                <Tooltip {...tip} />
                <Legend />
                <Bar dataKey="sold" name="Sold" stackId="a" fill={ULTRA} />
                <Bar dataKey="left" name="Open" stackId="a" fill={ADMIT} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Sell-through" note="Share of seats sold, for the eight best-selling events.">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.rate} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid horizontal={false} stroke={LINE} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: INK }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: INK }} />
                <Tooltip {...tip} formatter={(v) => [`${v}%`, "Sold"]} />
                <Bar dataKey="rate" name="Sold" fill={ULTRA} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <div className="lg:col-span-2">
            <ChartCard title="Events by month" note="How many events are scheduled in each month, past and future." height={240}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.months} margin={{ left: -12, right: 8 }}>
                  <CartesianGrid vertical={false} stroke={LINE} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: INK }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: INK }} />
                  <Tooltip {...tip} />
                  <Bar dataKey="events" name="Events" fill={INK} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}
    </>
  );
}
