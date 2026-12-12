
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");
const validateRequest = require("../middleware/validateRequest");
const validateBookingId = require("../middleware/validateBookingId");

const {
  createBookingSchema,
} = require("../validators/bookingValidator");

const {
  createBookingController,
  getMyBookingsController,
  getBookingByIdController,
} = require("../controllers/bookingController");

// Create a booking
router.post(
  "/",
  authenticate,
  validateRequest(createBookingSchema),
  createBookingController
);

// Get logged-in user's bookings
router.get(
  "/my-bookings",
  authenticate,
  getMyBookingsController
);

// Get a particular booking
router.get(
  "/:id",
  authenticate,
  validateBookingId,
  getBookingByIdController
);

module.exports = router;
