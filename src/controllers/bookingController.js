const { createBooking, getBookingById, getMyBookings } = require("../services/bookingService");

const createBookingController = async (req, res, next) => {
  try {
    const { quantity, eventId } = req.body;
    const booking = await createBooking(req.user.userId, eventId, quantity);
    return res.status(201).json({
        status:"success",
        data:{
            booking
        }
    })
  } catch (error) {next(error)}
};
const getMyBookingsController = async (req, res, next) => {
  try {
    const bookings = await getMyBookings(req.user.userId);
    return res.status(200).json({
        status:"success",
        data:{
            bookings
        }
    })
  } catch (error) {next(error)}
};
const getBookingByIdController = async (req, res, next) => {
  try {
    const id = req.params.id;

    const booking = await getBookingById(id, req.user.userId);
    return res.status(200).json({
        status:"success",
        data:{
            booking
        }
    })
  } catch (error) {next(error)}
};


module.exports = {
    createBookingController,
    getBookingByIdController,
    getMyBookingsController
}