import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { makeBooking, makeEvent, renderWithProviders, signIn } from "./test/utils";

const events = vi.hoisted(() => ({ listEvents: vi.fn(), getEvent: vi.fn(), createEvent: vi.fn(), updateEvent: vi.fn(), deleteEvent: vi.fn() }));
const bookings = vi.hoisted(() => ({ listMyBookings: vi.fn(), getBooking: vi.fn(), createBooking: vi.fn() }));
vi.mock("./api/eventsApi", () => events);
vi.mock("./api/bookingsApi", () => bookings);
vi.mock("./pages/admin/AnalyticsPage", () => ({ default: () => <h1>Analytics page</h1> }));

beforeEach(() => {
  vi.clearAllMocks();
  events.listEvents.mockResolvedValue([makeEvent()]);
  bookings.listMyBookings.mockResolvedValue([makeBooking()]);
});

describe("routing and navigation", () => {
  it("redirects signed-out visitors to login", () => {
    renderWithProviders(<App />, { route: "/app/bookings" });
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("shows customers their own navigation only", async () => {
    signIn("user");
    renderWithProviders(<App />, { route: "/app" });
    const nav = (await screen.findAllByRole("navigation", { name: "Main" }))[0];
    expect(within(nav).getByRole("link", { name: "Events" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "My bookings" })).toBeInTheDocument();
    expect(within(nav).queryByRole("link", { name: "Manage events" })).not.toBeInTheDocument();
    expect(await screen.findByText("Your next event")).toBeInTheDocument();
  });

  it("blocks customers from admin routes", async () => {
    signIn("user");
    renderWithProviders(<App />, { route: "/admin/events/new" });
    expect(await screen.findByText(/Welcome back/)).toBeInTheDocument();
    expect(screen.queryByText("Create an event")).not.toBeInTheDocument();
  });

  it("gives admins the admin console and every admin destination works", async () => {
    signIn("admin");
    renderWithProviders(<App />, { route: "/app" });
    expect(await screen.findByRole("heading", { name: "Box office" })).toBeInTheDocument();
    const nav = screen.getAllByRole("navigation", { name: "Main" })[0];
    const user = userEvent.setup();
    await user.click(within(nav).getByRole("link", { name: "Manage events" }));
    expect(await screen.findByRole("heading", { name: "Manage events" })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Create event" }));
    expect(await screen.findByRole("heading", { name: "Create an event" })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Bookings" }));
    expect(await screen.findByRole("heading", { name: "Bookings" })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Analytics" }));
    expect(await screen.findByRole("heading", { name: "Analytics page" })).toBeInTheDocument();
  });

  it("signs out and returns to login", async () => {
    signIn("user");
    renderWithProviders(<App />, { route: "/app" });
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Account menu" }));
    await user.click(screen.getByRole("menuitem", { name: /Sign out/ }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(localStorage.getItem("admit.session")).toBeNull();
  });

  it("opens event discovery with filtering", async () => {
    events.listEvents.mockResolvedValue([makeEvent(), makeEvent({ _id: "64b000000000000000000002", title: "Quiet Poetry Evening", eventCode: "POET-1", venue: "Library" })]);
    signIn("user");
    renderWithProviders(<App />, { route: "/app/events" });
    const user = userEvent.setup();
    expect(await screen.findByText("Quiet Poetry Evening")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Search events"), "poetry");
    expect(screen.queryByText("Harbour Lights Concert")).not.toBeInTheDocument();
    await user.clear(screen.getByLabelText("Search events"));
    await user.type(screen.getByLabelText("Search events"), "zzz");
    expect(await screen.findByText("No events match")).toBeInTheDocument();
  });

  it("shows a not-found state for an unknown event", async () => {
    events.getEvent.mockRejectedValue({ response: { status: 404, data: { status: "error", message: "Event doesn't exist!" } } });
    signIn("user");
    renderWithProviders(<App />, { route: "/app/events/64b0000000000000000000ff" });
    expect(await screen.findByText("Event not found")).toBeInTheDocument();
  });
});
