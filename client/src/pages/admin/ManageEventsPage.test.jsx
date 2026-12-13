import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ManageEventsPage from "./ManageEventsPage";
import { makeEvent, renderWithProviders, signIn } from "../../test/utils";

const api = vi.hoisted(() => ({ listEvents: vi.fn(), deleteEvent: vi.fn() }));
vi.mock("../../api/eventsApi", () => api);

const events = [
  makeEvent({ _id: "64b0000000000000000000a1", title: "Jazz Night", eventCode: "JAZZ-1", availableSeats: 90 }),
  makeEvent({ _id: "64b0000000000000000000a2", title: "Tech Summit", eventCode: "TECH-1", venue: "Convention Centre" }),
];

beforeEach(() => {
  vi.clearAllMocks();
  signIn("admin");
  api.listEvents.mockResolvedValue(events);
});

// Both the table and the mobile list render; scope queries to the table.
const table = async () => within(await screen.findByRole("table"));

describe("ManageEventsPage", () => {
  it("lists events and filters by search", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ManageEventsPage />);
    const t = await table();
    expect(t.getByText("Jazz Night")).toBeInTheDocument();
    expect(t.getByText("Tech Summit")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Search events"), "tech");
    expect(t.queryByText("Jazz Night")).not.toBeInTheDocument();
    expect(t.getByText("Tech Summit")).toBeInTheDocument();
  });

  it("asks before deleting, warns about sold tickets, then refreshes the list", async () => {
    api.deleteEvent.mockResolvedValue(events[0]);
    const user = userEvent.setup();
    renderWithProviders(<ManageEventsPage />);
    const t = await table();
    await user.click(t.getByRole("button", { name: "Delete Jazz Night" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete this event?" });
    expect(within(dialog).getByText(/10 tickets have been sold/)).toBeInTheDocument();
    expect(api.deleteEvent).not.toHaveBeenCalled();
    api.listEvents.mockResolvedValue([events[1]]);
    await user.click(within(dialog).getByRole("button", { name: "Delete event" }));
    expect(api.deleteEvent).toHaveBeenCalledWith("64b0000000000000000000a1");
    await waitFor(() => expect(t.queryByText("Jazz Night")).not.toBeInTheDocument());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the dialog and shows the server error when deletion fails", async () => {
    api.deleteEvent.mockRejectedValue({ response: { status: 404, data: { status: "error", message: "Event doesn't exist!" } } });
    const user = userEvent.setup();
    renderWithProviders(<ManageEventsPage />);
    const t = await table();
    await user.click(t.getByRole("button", { name: "Delete Tech Summit" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete event" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Event doesn't exist!");
  });

  it("shows an error state with retry when loading fails", async () => {
    api.listEvents.mockRejectedValueOnce({ request: {} });
    const user = userEvent.setup();
    renderWithProviders(<ManageEventsPage />);
    expect(await screen.findByText("We couldn't load events")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await table()).toBeTruthy();
  });
});
