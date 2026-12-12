
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

const createBooking = async (userId, eventId, quantity) => {
  // Validate quantity before starting a transaction
  if (quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  if (!Number.isInteger(quantity)) {
    throw new Error("Quantity must be an integer");
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const event = await Event.findById(eventId);

    if (!event) {
      throw new Error("Event doesn't exist!");
    }

    if (new Date(event.date) <= new Date()) {
      throw new Error("Cannot book tickets for past events");
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: quantity },
      },
      {
        $inc: {
          availableSeats: -quantity,
        },
      },
      {
        new: true,
        session,
      }
    );

    if (!updatedEvent) {
      throw new Error("Not enough seats available");
    }

    const totalPrice = event.price * quantity;

    const booking = new Booking({
      user: userId,
      event: eventId,
      quantity,
      pricePerTicket: event.price,
      totalPrice,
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
  const bookings = await Booking.find({
    user: userId,
  }).populate("event");

  return bookings;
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

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById
};
