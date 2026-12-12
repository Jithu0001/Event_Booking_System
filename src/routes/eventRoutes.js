
const express = require("express");
const router = express.Router();

const {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
} = require("../controllers/eventController");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const validateEventId = require("../middleware/eventValidation");

const {
  eventCreationValidationSchema,
  validateUpdateEventSchema,
} = require("../validators/eventValidator");

// Create event - Admin only
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(eventCreationValidationSchema),
  createEventController
);

// Get all events - Authenticated users
router.get(
  "/",
  authenticate,
  authorize("admin", "user"),
  getAllEventsController
);

// Get event by ID - Authenticated users
router.get(
  "/:id",
  authenticate,
  authorize("admin", "user"),
  validateEventId,
  getEventByIdController
);

// Update event - Admin only
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateEventId,
  validateRequest(validateUpdateEventSchema),
  updateEventController
);

// Delete event - Admin only
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateEventId,
  deleteEventController
);

module.exports = router;
