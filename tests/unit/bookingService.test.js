
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");
const mongoose = require("mongoose");
const { createBooking } = require("../../src/services/bookingService");

jest.mock("../../src/models/Event");
jest.mock("../../src/models/Booking");

describe("Booking Service - Create Booking", () => {
  let mockSession;
  let mockEvent;

  const userId = new mongoose.Types.ObjectId();
  const eventId = new mongoose.Types.ObjectId();

  beforeEach(() => {
    jest.clearAllMocks();

    mockSession = {
      startTransaction: jest.fn(),
      commitTransaction: jest.fn().mockResolvedValue(undefined),
      abortTransaction: jest.fn().mockResolvedValue(undefined),
      endSession: jest.fn().mockResolvedValue(undefined),
    };

    jest.spyOn(mongoose, "startSession").mockResolvedValue(mockSession);

    mockEvent = {
      _id: eventId,
      title: "Tech Conference",
      date: new Date("2027-06-15T10:00:00.000Z"),
      price: 500,
      totalSeats: 100,
      availableSeats: 50,
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should create a booking successfully", async () => {
    Event.findById.mockResolvedValue(mockEvent);

    Event.findOneAndUpdate.mockResolvedValue({
      ...mockEvent,
      availableSeats: 48,
    });

    const savedBooking = {
      _id: new mongoose.Types.ObjectId(),
      user: userId,
      event: eventId,
      quantity: 2,
      pricePerTicket: 500,
      totalPrice: 1000,
      status: "confirmed",
      save: jest.fn().mockResolvedValue(undefined),
    };

    Booking.mockImplementation(() => savedBooking);

    const result = await createBooking(userId, eventId, 2);

    expect(result).toBe(savedBooking);
    expect(savedBooking.save).toHaveBeenCalledWith({
      session: mockSession,
    });
    expect(mockSession.commitTransaction).toHaveBeenCalled();
  });

  it("should calculate total price correctly", async () => {
    Event.findById.mockResolvedValue(mockEvent);
    Event.findOneAndUpdate.mockResolvedValue(mockEvent);

    const savedBooking = {
      save: jest.fn().mockResolvedValue(undefined),
    };

    Booking.mockImplementation((data) => ({
      ...data,
      ...savedBooking,
    }));

    await createBooking(userId, eventId, 3);

    expect(Booking).toHaveBeenCalledWith(
      expect.objectContaining({
        quantity: 3,
        pricePerTicket: 500,
        totalPrice: 1500,
      })
    );
  });

  it("should reject booking when event does not exist", async () => {
    Event.findById.mockResolvedValue(null);

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Event doesn't exist!");

    expect(mockSession.abortTransaction).toHaveBeenCalled();
  });

  it("should reject booking for a past event", async () => {
    Event.findById.mockResolvedValue({
      ...mockEvent,
      date: new Date("2020-01-01"),
    });

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Cannot book tickets for past events");
  });

  it("should reject booking when insufficient seats are available", async () => {
    Event.findById.mockResolvedValue({
      ...mockEvent,
      availableSeats: 1,
    });

    Event.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Not enough seats available");
  });

  it("should reject quantity less than 1", async () => {
    await expect(
      createBooking(userId, eventId, 0)
    ).rejects.toThrow("Quantity must be at least 1");
  });

  it("should reject negative quantity", async () => {
    await expect(
      createBooking(userId, eventId, -1)
    ).rejects.toThrow("Quantity must be at least 1");
  });

  it("should reject decimal quantity", async () => {
    await expect(
      createBooking(userId, eventId, 1.5)
    ).rejects.toThrow("Quantity must be an integer");
  });

  it("should abort transaction when booking creation fails", async () => {
    Event.findById.mockResolvedValue(mockEvent);
    Event.findOneAndUpdate.mockResolvedValue(mockEvent);

    Booking.mockImplementation(() => ({
      save: jest.fn().mockRejectedValue(new Error("Database error")),
    }));

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Database error");

    expect(mockSession.abortTransaction).toHaveBeenCalled();
    expect(mockSession.endSession).toHaveBeenCalled();
  });

  it("should abort transaction when event lookup fails", async () => {
    Event.findById.mockRejectedValue(new Error("Database error"));

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow("Database error");

    expect(mockSession.abortTransaction).toHaveBeenCalled();
  });

  it("should end the session after successful booking", async () => {
    Event.findById.mockResolvedValue(mockEvent);
    Event.findOneAndUpdate.mockResolvedValue(mockEvent);

    Booking.mockImplementation(() => ({
      save: jest.fn().mockResolvedValue(undefined),
    }));

    await createBooking(userId, eventId, 2);

    expect(mockSession.endSession).toHaveBeenCalled();
  });

  it("should end the session after failed booking", async () => {
    Event.findById.mockResolvedValue(null);

    await expect(
      createBooking(userId, eventId, 2)
    ).rejects.toThrow();

    expect(mockSession.endSession).toHaveBeenCalled();
  });
});
