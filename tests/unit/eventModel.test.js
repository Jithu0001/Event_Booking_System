
const mongoose = require("mongoose");
const Event = require("../../src/models/Event");

describe("Event Model", () => {
  const validEvent = {
    title: "Tech Conference 2027",
    description: "A technology conference for developers",
    eventCode: "TECH2027",
    date: new Date("2027-06-15T10:00:00.000Z"),
    venue: "Hyderabad Convention Center",
    price: 500,
    totalSeats: 100,
    availableSeats: 100,
    createdBy: new mongoose.Types.ObjectId(),
  };

  it("should create an event with valid data", async () => {
    const event = new Event(validEvent);
    const error = event.validateSync();

    expect(error).toBeUndefined();
    expect(event.title).toBe(validEvent.title);
    expect(event.eventCode).toBe(validEvent.eventCode);
    expect(event.price).toBe(500);
    expect(event.totalSeats).toBe(100);
    expect(event.availableSeats).toBe(100);
  });

  it("should require all mandatory fields", () => {
    const event = new Event({});
    const error = event.validateSync();

    expect(error).toBeDefined();

    const requiredFields = [
      "title",
      "description",
      "eventCode",
      "date",
      "venue",
      "price",
      "totalSeats",
      "availableSeats",
      "createdBy",
    ];

    requiredFields.forEach((field) => {
      expect(error.errors[field]).toBeDefined();
    });
  });

  it("should reject a negative ticket price", () => {
    const event = new Event({
      ...validEvent,
      price: -100,
    });

    const error = event.validateSync();

    expect(error.errors.price).toBeDefined();
  });

  it("should allow a ticket price of zero", () => {
    const event = new Event({
      ...validEvent,
      price: 0,
    });

    expect(event.validateSync()).toBeUndefined();
  });

  it("should reject zero total seats", () => {
    const event = new Event({
      ...validEvent,
      totalSeats: 0,
    });

    const error = event.validateSync();

    expect(error.errors.totalSeats).toBeDefined();
  });

  it("should reject negative total seats", () => {
    const event = new Event({
      ...validEvent,
      totalSeats: -10,
    });

    const error = event.validateSync();

    expect(error.errors.totalSeats).toBeDefined();
  });

  it("should reject negative available seats", () => {
    const event = new Event({
      ...validEvent,
      availableSeats: -5,
    });

    const error = event.validateSync();

    expect(error.errors.availableSeats).toBeDefined();
  });

  it("should reject available seats exceeding total seats", () => {
    const event = new Event({
      ...validEvent,
      totalSeats: 100,
      availableSeats: 120,
    });

    const error = event.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.availableSeats).toBeDefined();
  });

  it("should reject an invalid event date", () => {
    const event = new Event({
      ...validEvent,
      date: "not-a-valid-date",
    });

    const error = event.validateSync();

    expect(error.errors.date).toBeDefined();
  });

  it("should reject an invalid createdBy ObjectId", () => {
    const event = new Event({
      ...validEvent,
      createdBy: "invalid-object-id",
    });

    const error = event.validateSync();

    expect(error.errors.createdBy).toBeDefined();
  });

  it("should reference the User model in createdBy", () => {
    const createdByPath = Event.schema.path("createdBy");

    expect(createdByPath.options.ref).toBe("User");
    expect(createdByPath.instance).toBe("ObjectId");
  });

  it("should enforce unique event codes at the schema level", () => {
    const eventCodePath = Event.schema.path("eventCode");

    expect(eventCodePath.options.unique).toBe(true);
  });

  it("should automatically enable timestamps", () => {
    expect(Event.schema.options.timestamps).toBe(true);
  });

  it("should reject an empty event title", () => {
    const event = new Event({
      ...validEvent,
      title: "",
    });

    const error = event.validateSync();

    expect(error.errors.title).toBeDefined();
  });

  it("should reject an empty event code", () => {
    const event = new Event({
      ...validEvent,
      eventCode: "",
    });

    const error = event.validateSync();

    expect(error.errors.eventCode).toBeDefined();
  });
});
