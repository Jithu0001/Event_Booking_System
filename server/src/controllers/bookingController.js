const {
  createBooking,
  getBookingById,
  getMyBookings,
  cancelBooking,
} = require("../services/bookingService");

const createBookingController = async (req, res, next) => {
  try {
    const { quantity, eventId } = req.body;

    const booking = await createBooking(
      req.user.userId,
      eventId,
      quantity
    );

    return res.status(201).json({
      status: "success",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookingsController = async (req, res, next) => {
  try {
    const bookings = await getMyBookings(req.user.userId);

    return res.status(200).json({
      status: "success",
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

const getBookingByIdController = async (req, res, next) => {
  try {
    const booking = await getBookingById(
      req.params.id,
      req.user.userId
    );

    return res.status(200).json({
      status: "success",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

const cancelBookingController = async (req, res, next) => {
  try {
    const booking = await cancelBooking(
      req.params.id,
      req.user.userId
    );

    return res.status(200).json({
      status: "success",
      message: "Booking cancelled successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBookingController,
  getBookingByIdController,
  getMyBookingsController,
  cancelBookingController,
};