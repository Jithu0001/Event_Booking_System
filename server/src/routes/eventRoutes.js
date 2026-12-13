const express = require("express");
const router = express.Router();

const {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
  addSeatsController,
} = require("../controllers/eventController");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const validateEventId = require("../middleware/eventValidation");

const {
  eventCreationValidationSchema,
  validateUpdateEventSchema,
} = require("../validators/eventValidator");

const {
  addSeatsSchema,
} = require("../validators/seatValidator");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateRequest(eventCreationValidationSchema),
  createEventController
);

router.get(
  "/",
  authenticate,
  authorize("admin", "user"),
  getAllEventsController
);

router.get(
  "/:id",
  authenticate,
  authorize("admin", "user"),
  validateEventId,
  getEventByIdController
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateEventId,
  validateRequest(validateUpdateEventSchema),
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateEventId,
  deleteEventController
);

router.post(
  "/:id/add-seats",
  authenticate,
  authorize("admin"),
  validateEventId,
  validateRequest(addSeatsSchema),
  addSeatsController
);

module.exports = router;