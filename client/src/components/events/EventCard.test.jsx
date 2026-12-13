import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import EventCard from "./EventCard";
import { makeEvent, renderWithProviders } from "../../test/utils";

describe("EventCard", () => {
  it("shows the facts from the API and links to the event", () => {
    renderWithProviders(<EventCard event={makeEvent()} to="/app/events/abc" />);
    expect(screen.getByRole("heading", { name: "Harbour Lights Concert" })).toBeInTheDocument();
    expect(screen.getByText("Beach Road Arena")).toBeInTheDocument();
    expect(screen.getByText("₹750")).toBeInTheDocument();
    expect(screen.getByText("40 of 100 seats left")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View details for Harbour Lights Concert" })).toHaveAttribute("href", "/app/events/abc");
  });
  it("flags sold-out events", () => {
    renderWithProviders(<EventCard event={makeEvent({ availableSeats: 0 })} to="/x" />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });
});
