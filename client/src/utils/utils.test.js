import { describe, expect, it } from "vitest";
import { bookingPhase, bookingStats, DEFAULT_FILTERS, eventState, filterEvents, paginate, validateQuantity } from "./events";
import { isTokenExpired } from "./session";
import { parseApiError } from "./errors";
import { fromDateTimeLocal, toDateTimeLocal } from "./format";
import { makeBooking, makeEvent, makeToken } from "../test/utils";

describe("eventState", () => {
  it("classifies events", () => {
    expect(eventState(makeEvent())).toBe("on-sale");
    expect(eventState(makeEvent({ availableSeats: 3 }))).toBe("low");
    expect(eventState(makeEvent({ availableSeats: 0 }))).toBe("sold-out");
    expect(eventState(makeEvent({ date: new Date(Date.now() - 1000).toISOString() }))).toBe("ended");
  });
  it("treats a past event as ended even if it still has seats", () => {
    expect(eventState(makeEvent({ date: new Date(Date.now() - 1000).toISOString(), availableSeats: 50 }))).toBe("ended");
  });
});

describe("validateQuantity", () => {
  const ev = makeEvent({ availableSeats: 5 });
  it("rejects zero, negatives, fractions, NaN and too many", () => {
    expect(validateQuantity(0, ev)).toMatch(/at least 1/);
    expect(validateQuantity(-2, ev)).toMatch(/at least 1/);
    expect(validateQuantity(1.5, ev)).toMatch(/whole number/);
    expect(validateQuantity(NaN, ev)).toMatch(/whole number/);
    expect(validateQuantity(6, ev)).toBe("Only 5 seats are left.");
  });
  it("accepts 1 through availableSeats", () => {
    expect(validateQuantity(1, ev)).toBeNull();
    expect(validateQuantity(5, ev)).toBeNull();
  });
});

describe("filterEvents", () => {
  const events = [
    makeEvent({ _id: "1", title: "Jazz Night", venue: "Hall A", price: 500, date: new Date(Date.now() + 2 * 86400000).toISOString() }),
    makeEvent({ _id: "2", title: "Tech Summit", venue: "Hall B", price: 2000, availableSeats: 0, date: new Date(Date.now() + 5 * 86400000).toISOString() }),
    makeEvent({ _id: "3", title: "Old Show", venue: "Hall A", date: new Date(Date.now() - 86400000).toISOString() }),
  ];
  const ids = (f) => filterEvents(events, { ...DEFAULT_FILTERS, ...f }).map((e) => e._id);
  it("hides past events by default and can include them", () => {
    expect(ids({})).toEqual(["1", "2"]);
    expect(ids({ includePast: true })).toContain("3");
  });
  it("searches, filters by venue, price and availability", () => {
    expect(ids({ q: "jazz" })).toEqual(["1"]);
    expect(ids({ venue: "Hall B" })).toEqual(["2"]);
    expect(ids({ maxPrice: "1000" })).toEqual(["1"]);
    expect(ids({ availableOnly: true })).toEqual(["1"]);
  });
  it("sorts", () => {
    expect(ids({ sort: "price-desc" })).toEqual(["2", "1"]);
  });
});

describe("paginate", () => {
  it("clamps the page", () => {
    const r = paginate([1, 2, 3, 4, 5], 9, 2);
    expect(r).toMatchObject({ page: 3, pages: 3, items: [5] });
  });
});

describe("bookings", () => {
  it("derives phase", () => {
    expect(bookingPhase(makeBooking())).toBe("upcoming");
    expect(bookingPhase(makeBooking({ status: "cancelled" }))).toBe("cancelled");
    expect(bookingPhase(makeBooking({ event: null }))).toBe("removed");
    expect(bookingPhase(makeBooking({ event: makeEvent({ date: new Date(Date.now() - 1000).toISOString() }) }))).toBe("completed");
  });
  it("counts stats", () => {
    const s = bookingStats([makeBooking(), makeBooking({ status: "cancelled" }), makeBooking({ event: null })]);
    expect(s).toMatchObject({ total: 3, upcoming: 1, cancelled: 1, removed: 1 });
  });
});

describe("session helpers", () => {
  it("detects expired tokens", () => {
    expect(isTokenExpired(makeToken({ expiresInSec: 60 }))).toBe(false);
    expect(isTokenExpired(makeToken({ expiresInSec: -60 }))).toBe(true);
    expect(isTokenExpired("garbage")).toBe(true);
  });
});

describe("parseApiError", () => {
  const res = (status, data) => ({ response: { status, data } });
  it("handles the backend's error shapes", () => {
    expect(parseApiError(res(400, { status: "error", message: "Invalid input details", errors: ['"quantity" must be a number'] }))).toMatchObject({ status: 400, message: "Invalid input details", details: ['"quantity" must be a number'] });
    expect(parseApiError(res(401, "Invalid token")).message).toBe("Invalid token");
    expect(parseApiError(res(401, { message: "Unauthorized" })).message).toBe("Unauthorized");
    expect(parseApiError(res(403, { message: "Unauthorized!!" })).message).toMatch(/permission/);
    expect(parseApiError(res(500, { message: "Internal server error" })).message).toMatch(/couldn't complete/);
  });
  it("handles network failures", () => {
    expect(parseApiError({ request: {} }).message).toMatch(/Can't reach the server/);
  });
});

describe("datetime-local conversion", () => {
  it("round-trips", () => {
    const iso = "2031-03-14T13:30:00.000Z";
    expect(fromDateTimeLocal(toDateTimeLocal(iso))).toBe(iso);
  });
});
