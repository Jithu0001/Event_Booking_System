import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookingPanel from "./BookingPanel";
import { makeEvent, renderWithProviders } from "../../test/utils";

const api = vi.hoisted(() => ({ createBooking: vi.fn() }));
vi.mock("../../api/bookingsApi", () => api);

beforeEach(() => vi.clearAllMocks());

const setQty = async (user, value) => {
  const input = screen.getByLabelText("Number of tickets");
  await user.clear(input);
  if (value !== "") await user.type(input, String(value));
};

describe("BookingPanel", () => {
  it("calculates the total from price and quantity", async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingPanel event={makeEvent({ price: 750 })} />);
    expect(screen.getByTestId("total")).toHaveTextContent("₹750");
    await setQty(user, 3);
    expect(screen.getByTestId("total")).toHaveTextContent("₹2,250");
  });

  it.each([["0", /at least 1/], ["41", /Only 40 seats are left/], ["", /whole number/]])("blocks quantity %j", async (value, message) => {
    const user = userEvent.setup();
    renderWithProviders(<BookingPanel event={makeEvent({ availableSeats: 40 })} />);
    await setQty(user, value);
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("button", { name: "Book tickets" })).toBeDisabled();
  });

  it("books through the API and only shows success after it confirms", async () => {
    let resolve;
    api.createBooking.mockReturnValue(new Promise((r) => { resolve = r; }));
    const onBooked = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<BookingPanel event={makeEvent()} onBooked={onBooked} />);
    await setQty(user, 2);
    await user.click(screen.getByRole("button", { name: "Book tickets" }));
    const dialog = await screen.findByRole("dialog", { name: "Confirm your booking" });
    await user.click(within(dialog).getByRole("button", { name: "Confirm booking" }));
    expect(api.createBooking).toHaveBeenCalledWith({ eventId: "64b000000000000000000001", quantity: 2 });
    expect(screen.queryByText("You're booked")).not.toBeInTheDocument();
    resolve({ _id: "64c0000000000000000000ab", quantity: 2, totalPrice: 1500 });
    expect(await screen.findByText("You're booked")).toBeInTheDocument();
    expect(onBooked).toHaveBeenCalled();
  });

  it("keeps the dialog open and shows the server's reason when booking fails", async () => {
    api.createBooking.mockRejectedValue({ response: { status: 400, data: { status: "error", message: "Not enough seats available" } } });
    const onBooked = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<BookingPanel event={makeEvent()} onBooked={onBooked} />);
    await user.click(screen.getByRole("button", { name: "Book tickets" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Confirm booking" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Not enough seats available");
    expect(screen.queryByText("You're booked")).not.toBeInTheDocument();
    await waitFor(() => expect(onBooked).toHaveBeenCalled()); // parent refreshes seat counts
  });

  it("does not offer booking for past or sold-out events", () => {
    const { unmount } = renderWithProviders(<BookingPanel event={makeEvent({ date: new Date(Date.now() - 60000).toISOString() })} />);
    expect(screen.queryByRole("button", { name: "Book tickets" })).not.toBeInTheDocument();
    expect(screen.getByText(/can't be booked/)).toBeInTheDocument();
    unmount();
    renderWithProviders(<BookingPanel event={makeEvent({ availableSeats: 0 })} />);
    expect(screen.queryByRole("button", { name: "Book tickets" })).not.toBeInTheDocument();
    expect(screen.getByText(/Every seat/)).toBeInTheDocument();
  });
});
