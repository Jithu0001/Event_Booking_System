const Event = require("../models/Event");

const createEvent = async (eventData, adminId) => {
  const { eventCode } = eventData;

  const existing = await Event.findOne({ eventCode });

  if (existing) {
    throw new Error("Event already exists");
  }

  return Event.create({
    ...eventData,
    createdBy: adminId,
  });
};

const getAllEvents = async () => {
  return Event.find();
};

const getEventById = async (id) => {
  const event = await Event.findById(id);

  if (!event) {
    throw new Error("Event doesn't exist!");
  }

  return event;
};

const updateEvent = async (id, eventData) => {
  const existingEvent = await Event.findById(id);

  if (!existingEvent) {
    throw new Error("Event doesn't exist!");
  }

  const updatedData = {
    ...existingEvent.toObject(),
    ...eventData,
  };

  if (updatedData.availableSeats > updatedData.totalSeats) {
    throw new Error("Available seats cannot exceed total seats.");
  }

  return Event.findByIdAndUpdate(
    id,
    { $set: eventData },
    {
      new: true,
      runValidators: true,
    }
  );
};

const deleteEvent = async (id) => {
  const event = await Event.findByIdAndDelete(id);

  if (!event) {
    throw new Error("Event doesn't exist!");
  }

  return event;
};

const addSeats = async (eventId, seats) => {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new Error(
      Number.isInteger(seats)
        ? "Seats must be at least 1"
        : "Seats must be an integer"
    );
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    {
      $inc: {
        totalSeats: seats,
        availableSeats: seats,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!event) {
    throw new Error("Event doesn't exist!");
  }

  return event;
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};