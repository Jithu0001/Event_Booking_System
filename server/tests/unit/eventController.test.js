
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../../src/services/eventService");

const {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController
} = require("../../src/controllers/eventController");

jest.mock("../../src/services/eventService", () => ({
  createEvent: jest.fn(),
  getAllEvents: jest.fn(),
  getEventById: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

describe("Event Controller", () => {
  let req;
  let res;
  let next;

  const validEvent = {
    title: "Tech Conference 2027",
    description: "A technology conference",
    eventCode: "TECH2027",
    date: new Date("2027-06-15T10:00:00.000Z"),
    venue: "Hyderabad Convention Center",
    price: 500,
    totalSeats: 100,
    availableSeats: 100,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      params: {},
      user: {
        userId: "admin123",
        role: "admin",
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  // CREATE EVENT
  describe("Create Event", () => {
    it("should create an event successfully", async () => {
      const createdEvent = {
        _id: "event123",
        ...validEvent,
        createdBy: "admin123",
      };

      req.body = validEvent;
      createEvent.mockResolvedValue(createdEvent);

      await createEventController(req, res, next);

      expect(createEvent).toHaveBeenCalledWith(
        validEvent,
        "admin123"
      );

      expect(res.status).toHaveBeenCalledWith(201);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        message: "Event created successfully",
        data: {
          event: createdEvent,
        },
      });

      expect(next).not.toHaveBeenCalled();
    });

    it("should use the authenticated admin ID instead of request body ID", async () => {
      req.body = {
        ...validEvent,
        createdBy: "fakeAdmin123",
      };

      createEvent.mockResolvedValue({
        ...validEvent,
        createdBy: "admin123",
      });

      await createEventController(req, res, next);

      expect(createEvent).toHaveBeenCalledWith(
        req.body,
        "admin123"
      );
    });

    it("should forward service errors to next middleware", async () => {
      req.body = validEvent;

      const error = new Error("Event already exists");
      createEvent.mockRejectedValue(error);

      await createEventController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  // GET ALL EVENTS
  describe("Get All Events", () => {
    it("should return all events successfully", async () => {
      const events = [
        { _id: "event1", title: "Event 1" },
        { _id: "event2", title: "Event 2" },
      ];

      getAllEvents.mockResolvedValue(events);

      await getAllEventsController(req, res, next);

      expect(getAllEvents).toHaveBeenCalled();

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        message: "Events retrieved successfully",
        data: {
          events,
        },
      });

      expect(next).not.toHaveBeenCalled();
    });

    it("should return an empty array when no events exist", async () => {
      getAllEvents.mockResolvedValue([]);

      await getAllEventsController(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            events: [],
          },
        })
      );
    });

    it("should forward service errors to next middleware", async () => {
      const error = new Error("Database error");
      getAllEvents.mockRejectedValue(error);

      await getAllEventsController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // GET EVENT BY ID
  describe("Get Event By ID", () => {
    it("should return an event successfully", async () => {
      const event = {
        _id: "event123",
        ...validEvent,
      };

      req.params.id = "event123";
      getEventById.mockResolvedValue(event);

      await getEventByIdController(req, res, next);

      expect(getEventById).toHaveBeenCalledWith("event123");

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        message: "Event retrieved successfully",
        data: {
          event,
        },
      });

      expect(next).not.toHaveBeenCalled();
    });

    it("should forward service errors to next middleware", async () => {
      req.params.id = "invalid123";

      const error = new Error("Event doesn't exist!");
      getEventById.mockRejectedValue(error);

      await getEventByIdController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // UPDATE EVENT
  describe("Update Event", () => {
    it("should update an event successfully", async () => {
      const updatedEvent = {
        _id: "event123",
        ...validEvent,
        title: "Updated Tech Conference",
      };

      req.params.id = "event123";
      req.body = {
        title: "Updated Tech Conference",
      };

      updateEvent.mockResolvedValue(updatedEvent);

      await updateEventController(req, res, next);

      expect(updateEvent).toHaveBeenCalledWith(
        "event123",
        req.body
      );

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        message: "Event updated successfully",
        data: {
          event: updatedEvent,
        },
      });

      expect(next).not.toHaveBeenCalled();
    });

    it("should forward service errors to next middleware", async () => {
      req.params.id = "invalid123";
      req.body = {
        title: "Updated Event",
      };

      const error = new Error("Event doesn't exist!");
      updateEvent.mockRejectedValue(error);

      await updateEventController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // DELETE EVENT
  describe("Delete Event", () => {
    it("should delete an event successfully", async () => {
      const deletedEvent = {
        _id: "event123",
        ...validEvent,
      };

      req.params.id = "event123";
      deleteEvent.mockResolvedValue(deletedEvent);

      await deleteEventController(req, res, next);

      expect(deleteEvent).toHaveBeenCalledWith("event123");

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        message: "Event deleted successfully",
        data: {
          event: deletedEvent,
        },
      });

      expect(next).not.toHaveBeenCalled();
    });

    it("should forward service errors to next middleware", async () => {
      req.params.id = "invalid123";

      const error = new Error("Event doesn't exist!");
      deleteEvent.mockRejectedValue(error);

      await deleteEventController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
