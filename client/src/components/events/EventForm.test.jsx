import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventForm, { buildCreatePayload, buildUpdatePayload, toFormValues } from "./EventForm";
import { makeEvent, renderWithProviders } from "../../test/utils";

const future = () => {
  const d = new Date(Date.now() + 5 * 86400000);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T18:30`;
};

describe("EventForm (create)", () => {
  it("validates required fields and seat limits", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<EventForm mode="create" onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Create event" }));
    expect(await screen.findByText("Enter an event code.")).toBeInTheDocument();
    expect(screen.getByText("Enter the event name.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Total seats"), "50");
    const avail = screen.getByLabelText("Seats available");
    expect(avail).toHaveValue(50); // follows total until edited
    await user.clear(avail);
    await user.type(avail, "60");
    await user.click(screen.getByRole("button", { name: "Create event" }));
    expect(await screen.findByText("Available seats can't exceed total seats.")).toBeInTheDocument();
  });

  it("submits a payload the API accepts", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<EventForm mode="create" onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("Event code"), "spring-1");
    await user.type(screen.getByLabelText("Event name"), "Spring Fair");
    await user.type(screen.getByLabelText("Description"), "Stalls and music.");
    await user.type(screen.getByLabelText("Venue"), "Town Hall");
    await user.type(screen.getByLabelText("Date and time"), future());
    await user.type(screen.getByLabelText("Ticket price"), "250");
    await user.type(screen.getByLabelText("Total seats"), "120");
    await user.click(screen.getByRole("button", { name: "Create event" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    const payload = buildCreatePayload(onSubmit.mock.calls[0][0]);
    expect(payload).toMatchObject({ eventCode: "SPRING-1", title: "Spring Fair", price: 250, totalSeats: 120, availableSeats: 120 });
    expect(Object.keys(payload).sort()).toEqual(["availableSeats", "date", "description", "eventCode", "price", "title", "totalSeats", "venue"]);
  });
});

describe("EventForm (edit)", () => {
  it("loads the event, locks the code, and rejects a total below available seats", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderWithProviders(<EventForm mode="edit" event={makeEvent()} onSubmit={onSubmit} />);
    expect(screen.getByLabelText("Event name")).toHaveValue("Harbour Lights Concert");
    expect(screen.getByLabelText("Event code")).toBeDisabled();
    await user.clear(screen.getByLabelText("Total seats"));
    await user.type(screen.getByLabelText("Total seats"), "30");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Available seats can't exceed total seats.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("buildUpdatePayload", () => {
  const initial = toFormValues(makeEvent());
  it("sends only changed fields and never eventCode", () => {
    const values = { ...initial, title: "  New title ", price: "900" };
    expect(buildUpdatePayload(initial, values)).toEqual({ title: "New title", price: 900 });
  });
  it("is empty when nothing changed", () => {
    expect(buildUpdatePayload(initial, { ...initial })).toEqual({});
  });
});
