const mongoose = require("mongoose");

const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");

const {
  cancelBooking,
} = require("../../src/services/bookingService");

const {
  addSeats,
} = require("../../src/services/eventService");

jest.mock("../../src/models/Event");
jest.mock("../../src/models/Booking");

describe("Cancellation service", () => {
  const bookingId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const eventId = new mongoose.Types.ObjectId();

  let session;
  let booking;
  let event;

  beforeEach(() => {
    jest.clearAllMocks();

    session = {
      startTransaction: jest.fn(),
      inTransaction: jest.fn(() => true),
      commitTransaction: jest.fn().mockResolvedValue(),
      abortTransaction: jest.fn().mockResolvedValue(),
      endSession: jest.fn().mockResolvedValue(),
    };

    jest.spyOn(mongoose, "startSession").mockResolvedValue(session);

    booking = {
      _id: bookingId,
      user: userId,
      event: eventId,
      quantity: 2,
      status: "cancelled",
    };

    event = {
      _id: eventId,
      date: new Date(Date.now() + 86400000),
      totalSeats: 10,
    };

    Booking.findOneAndUpdate.mockResolvedValue(booking);

    Event.findById.mockReturnValue({
      session: jest.fn().mockResolvedValue(event),
    });

    Event.findOneAndUpdate.mockResolvedValue({
      ...event,
      availableSeats: 5,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("cancels a confirmed booking and restores its quantity", async () => {
    const result = await cancelBooking(bookingId, userId);

    expect(result).toBe(booking);

    expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: bookingId,
        user: userId,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      {
        new: true,
        session,
      }
    );

    expect(Event.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: eventId,
        availableSeats: { $lte: 8 },
      },
      {
        $inc: { availableSeats: 2 },
      },
      {
        new: true,
        session,
      }
    );

    expect(session.commitTransaction).toHaveBeenCalled();
  });

  it("rejects a booking that is not owned by the user", async () => {
    Booking.findOneAndUpdate.mockResolvedValue(null);

    Booking.findOne.mockReturnValue({
      session: jest.fn().mockResolvedValue(null),
    });

    await expect(
      cancelBooking(bookingId, userId)
    ).rejects.toThrow("Booking doesn't exist!");

    expect(session.abortTransaction).toHaveBeenCalled();
  });

  it("rejects an already cancelled booking", async () => {
    Booking.findOneAndUpdate.mockResolvedValue(null);

    Booking.findOne.mockReturnValue({
      session: jest.fn().mockResolvedValue({
        status: "cancelled",
      }),
    });

    await expect(
      cancelBooking(bookingId, userId)
    ).rejects.toThrow("Booking already cancelled");
  });

  it("rejects cancellation after the event starts", async () => {
    event.date = new Date(Date.now() - 1000);

    await expect(
      cancelBooking(bookingId, userId)
    ).rejects.toThrow("Cannot cancel booking after event starts");

    expect(Event.findOneAndUpdate).not.toHaveBeenCalled();
    expect(session.abortTransaction).toHaveBeenCalled();
  });

  it("aborts when seat restoration fails", async () => {
    Event.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      cancelBooking(bookingId, userId)
    ).rejects.toThrow("Seat inventory cannot be restored safely");

    expect(session.abortTransaction).toHaveBeenCalled();
  });

  it("ends the session after a successful cancellation", async () => {
    await cancelBooking(bookingId, userId);

    expect(session.endSession).toHaveBeenCalled();
  });
});

describe("Add seats service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("increments total and available seats by the requested amount", async () => {
    const updated = {
      _id: "event1",
      totalSeats: 150,
      availableSeats: 85,
    };

    Event.findByIdAndUpdate.mockResolvedValue(updated);

    await expect(
      addSeats("event1", 50)
    ).resolves.toBe(updated);

    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
      "event1",
      {
        $inc: {
          totalSeats: 50,
          availableSeats: 50,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );
  });

  it("rejects zero seats", async () => {
    await expect(
      addSeats("event1", 0)
    ).rejects.toThrow("Seats must be at least 1");

    expect(Event.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects negative seats", async () => {
    await expect(
      addSeats("event1", -5)
    ).rejects.toThrow("Seats must be at least 1");
  });

  it("rejects fractional seats", async () => {
    await expect(
      addSeats("event1", 1.5)
    ).rejects.toThrow("Seats must be an integer");
  });

  it("rejects a nonexistent event", async () => {
    Event.findByIdAndUpdate.mockResolvedValue(null);

    await expect(
      addSeats("missing", 10)
    ).rejects.toThrow("Event doesn't exist!");
  });

  it("propagates database errors", async () => {
    Event.findByIdAndUpdate.mockRejectedValue(
      new Error("Database error")
    );

    await expect(
      addSeats("event1", 10)
    ).rejects.toThrow("Database error");
  });
});