// Runs what the frontend sends through the backend's own Joi schemas (src/validators),
// so a drift between the two shows up here. No database or server is needed.
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { buildCreatePayload, buildUpdatePayload, toFormValues } from "../../src/components/events/EventForm";
import { makeEvent } from "../../src/test/utils";

const require = createRequire(import.meta.url);
let v = null;
try {
  v = {
    auth: require("../../../src/validators/authValidator.js"),
    event: require("../../../src/validators/eventValidator.js"),
    booking: require("../../../src/validators/bookingValidator.js"),
  };
} catch {
  v = null; // backend dependencies not installed (run `npm install` in the repo root)
}

const check = (schema, body) => schema.validate(body, { abortEarly: false });

describe.skipIf(!v)("frontend payloads satisfy the backend validators", () => {
  const formValues = {
    eventCode: " spring-1 ", title: "Spring Fair", description: "Stalls and music.", venue: "Town Hall",
    date: "2031-05-01T18:30", price: "250", totalSeats: "120", availableSeats: "120",
  };

  it("register", () => {
    expect(check(v.auth.registrationSchema, { name: "Asha Rao", email: "asha@example.com", password: "longenough1" }).error).toBeUndefined();
    expect(check(v.auth.registrationSchema, { name: "A", email: "a@b.co", password: "short" }).error).toBeDefined(); // the 8-char rule the form mirrors
  });

  it("login", () => {
    expect(check(v.auth.loginSchema, { email: "asha@example.com", password: "x" }).error).toBeUndefined();
  });

  it("create event", () => {
    const body = buildCreatePayload(formValues);
    const { error, value } = check(v.event.eventCreationValidationSchema, body);
    expect(error).toBeUndefined();
    expect(value.eventCode).toBe("SPRING-1");
  });

  it("create event rejects what the form also rejects", () => {
    const body = buildCreatePayload({ ...formValues, availableSeats: "130" });
    expect(check(v.event.eventCreationValidationSchema, body).error).toBeDefined();
  });

  it("update event: changed fields only, and eventCode is not accepted by the API", () => {
    const initial = toFormValues(makeEvent());
    const body = buildUpdatePayload(initial, { ...initial, title: "Renamed", price: "999", date: "2031-06-01T20:00" });
    expect(Object.keys(body).sort()).toEqual(["date", "price", "title"]);
    expect(check(v.event.validateUpdateEventSchema, body).error).toBeUndefined();
    expect(check(v.event.validateUpdateEventSchema, { eventCode: "NEW" }).error).toBeDefined();
    expect(check(v.event.validateUpdateEventSchema, {}).error).toBeDefined(); // hence "nothing to save" is handled client-side
  });

  it("create booking", () => {
    const body = { eventId: "64b000000000000000000001", quantity: 3 };
    expect(check(v.booking.createBookingSchema, body).error).toBeUndefined();
    expect(check(v.booking.createBookingSchema, { ...body, quantity: 0 }).error).toBeDefined();
    expect(check(v.booking.createBookingSchema, { ...body, quantity: 1.5 }).error).toBeDefined();
  });
});
