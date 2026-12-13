const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

const createBooking = async (userId, eventId, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error(
      Number.isInteger(quantity)
        ? "Quantity must be at least 1"
        : "Quantity must be an integer"
    );
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const event = await Event.findById(eventId);

    if (!event) throw new Error("Event doesn't exist!");

    if (new Date(event.date) <= new Date()) {
      throw new Error("Cannot book tickets for past events");
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: quantity },
      },
      {
        $inc: { availableSeats: -quantity },
      },
      {
        new: true,
        session,
      }
    );

    if (!updatedEvent) {
      throw new Error("Not enough seats available");
    }

    const booking = new Booking({
      user: userId,
      event: eventId,
      quantity,
      pricePerTicket: event.price,
      totalPrice: event.price * quantity,
      status: "confirmed",
    });

    await booking.save({ session });
    await session.commitTransaction();

    return booking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

const getMyBookings = async (userId) => {
  return Booking.find({ user: userId }).populate("event");
};

const getBookingById = async (bookingId, userId) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    user: userId,
  }).populate("event");

  if (!booking) {
    throw new Error("Booking doesn't exist!");
  }

  return booking;
};

const cancelBooking = async (bookingId, userId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Only a confirmed booking owned by this user can be cancelled.
    const booking = await Booking.findOneAndUpdate(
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

    if (!booking) {
      const existingBooking = await Booking.findOne({
        _id: bookingId,
        user: userId,
      }).session(session);

      if (!existingBooking) {
        throw new Error("Booking doesn't exist!");
      }

      if (existingBooking.status === "cancelled") {
        throw new Error("Booking already cancelled");
      }

      throw new Error("Booking cannot be cancelled");
    }

    const event = await Event.findById(booking.event).session(session);

    if (!event) {
      throw new Error("Event doesn't exist!");
    }

    if (new Date(event.date) <= new Date()) {
      throw new Error("Cannot cancel booking after event starts");
    }

    // Restore the seats without allowing availableSeats to exceed totalSeats.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: booking.event,
        availableSeats: {
          $lte: event.totalSeats - booking.quantity,
        },
      },
      {
        $inc: { availableSeats: booking.quantity },
      },
      {
        new: true,
        session,
      }
    );

    if (!updatedEvent) {
      throw new Error("Seat inventory cannot be restored safely");
    }

    await session.commitTransaction();

    return booking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};