const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
} = require("../services/eventService");

const createEventController = async (req, res, next) => {
  try {
    const event = await createEvent(req.body, req.user.userId);

    return res.status(201).json({
      status: "success",
      data: { event },
      message: "Event created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllEventsController = async (req, res, next) => {
  try {
    const events = await getAllEvents();

    return res.status(200).json({
      status: "success",
      data: { events },
      message: "Events retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getEventByIdController = async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);

    return res.status(200).json({
      status: "success",
      data: { event },
      message: "Event retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateEventController = async (req, res, next) => {
  try {
    const event = await updateEvent(req.params.id, req.body);

    return res.status(200).json({
      status: "success",
      data: { event },
      message: "Event updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteEventController = async (req, res, next) => {
  try {
    const event = await deleteEvent(req.params.id);

    return res.status(200).json({
      status: "success",
      data: { event },
      message: "Event deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const addSeatsController = async (req, res, next) => {
  try {
    const event = await addSeats(req.params.id, req.body.seats);

    return res.status(200).json({
      status: "success",
      message: "Seats added successfully",
      data: { event },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
  addSeatsController,
};