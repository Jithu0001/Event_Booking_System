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
  cancelBookingController,
} = require("../controllers/bookingController");

router.post(
  "/",
  authenticate,
  validateRequest(createBookingSchema),
  createBookingController
);

router.get(
  "/my-bookings",
  authenticate,
  getMyBookingsController
);

router.get(
  "/:id",
  authenticate,
  validateBookingId,
  getBookingByIdController
);

router.post(
  "/:id/cancel",
  authenticate,
  validateBookingId,
  cancelBookingController
);

module.exports = router;