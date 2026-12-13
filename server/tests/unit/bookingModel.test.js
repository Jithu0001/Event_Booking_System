
const mongoose = require("mongoose");
const Booking = require("../../src/models/Booking");

describe("Booking Model", () => {
  const validBooking = {
    user: new mongoose.Types.ObjectId(),
    event: new mongoose.Types.ObjectId(),
    quantity: 2,
    pricePerTicket: 500,
    totalPrice: 1000,
  };

  it("should create a valid booking", async () => {
    const booking = new Booking(validBooking);

    await expect(booking.validate()).resolves.toBeUndefined();
  });

  it("should require a user", async () => {
    const booking = new Booking({
      ...validBooking,
      user: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require an event", async () => {
    const booking = new Booking({
      ...validBooking,
      event: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require quantity", async () => {
    const booking = new Booking({
      ...validBooking,
      quantity: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject quantity less than 1", async () => {
    const booking = new Booking({
      ...validBooking,
      quantity: 0,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject negative quantity", async () => {
    const booking = new Booking({
      ...validBooking,
      quantity: -1,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject decimal quantity", async () => {
    const booking = new Booking({
      ...validBooking,
      quantity: 1.5,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require pricePerTicket", async () => {
    const booking = new Booking({
      ...validBooking,
      pricePerTicket: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject negative pricePerTicket", async () => {
    const booking = new Booking({
      ...validBooking,
      pricePerTicket: -100,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require totalPrice", async () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject negative totalPrice", async () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: -100,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should default status to confirmed", () => {
    const booking = new Booking(validBooking);

    expect(booking.status).toBe("confirmed");
  });

  it("should allow cancelled status", async () => {
    const booking = new Booking({
      ...validBooking,
      status: "cancelled",
    });

    await expect(booking.validate()).resolves.toBeUndefined();
  });

  it("should reject an invalid status", async () => {
    const booking = new Booking({
      ...validBooking,
      status: "pending",
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reference the User model", () => {
    const booking = new Booking(validBooking);

    expect(booking.schema.path("user").options.ref).toBe("User");
  });

  it("should reference the Event model", () => {
    const booking = new Booking(validBooking);

    expect(booking.schema.path("event").options.ref).toBe("Event");
  });

  it("should have timestamps enabled", () => {
    const booking = new Booking(validBooking);

    expect(booking.schema.options.timestamps).toBe(true);
  });
});
