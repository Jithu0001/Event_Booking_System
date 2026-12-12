
const Event = require("../models/Event");

const createEvent = async (eventData, adminId) => {
    const { eventCode } = eventData;

    const existing = await Event.findOne({ eventCode });

    if (existing) {
        throw Error("Event already exists");
    }

    const event = await Event.create({
        ...eventData,
        createdBy: adminId
    });

    return event;
};

const getAllEvents = async () => {
    const events = await Event.find();
    return events;
};

const getEventById = async (id) => {
    const event = await Event.findById(id);

    if (!event) {
        throw Error("Event doesn't exist!");
    }

    return event;
};

const updateEvent = async (id, eventData) => {
    const existingEvent = await Event.findById(id);

    if (!existingEvent) {
        throw Error("Event doesn't exist!");
    }

    const updatedData = {
        ...existingEvent.toObject(),
        ...eventData
    };

    if (updatedData.availableSeats > updatedData.totalSeats) {
        throw Error("Available seats cannot exceed total seats.");
    }

    const event = await Event.findByIdAndUpdate(
        id,
        {
            $set: eventData
        },
        {
            new: true,
            runValidators: true
        }
    );

    return event;
};

const deleteEvent = async (id) => {
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
        throw Error("Event doesn't exist!");
    }

    return event;
};

module.exports = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
};
