
const Event = require("../../src/models/Event");

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../../src/services/eventService");

jest.mock("../../src/models/Event", () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
  create: jest.fn(),
}));

describe("Event Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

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

  // CREATE EVENT
  describe("Create Event", () => {
    it("should create an event successfully", async () => {
      const createdEvent = {
        _id: "event123",
        ...validEvent,
        createdBy: "admin123",
      };

      Event.findOne.mockResolvedValue(null);
      Event.create.mockResolvedValue(createdEvent);

      const result = await createEvent(validEvent, "admin123");

      expect(Event.findOne).toHaveBeenCalledWith({
        eventCode: "TECH2027",
      });

      expect(Event.create).toHaveBeenCalledWith({
        ...validEvent,
        createdBy: "admin123",
      });

      expect(result).toEqual(createdEvent);
    });

    it("should assign the authenticated admin as event creator", async () => {
      Event.findOne.mockResolvedValue(null);
      Event.create.mockResolvedValue({
        ...validEvent,
        createdBy: "admin123",
      });

      await createEvent(validEvent, "admin123");

      expect(Event.create).toHaveBeenCalledWith(
        expect.objectContaining({
          createdBy: "admin123",
        })
      );
    });

    it("should throw an error if event code already exists", async () => {
      Event.findOne.mockResolvedValue({
        eventCode: "TECH2027",
      });

      await expect(
        createEvent(validEvent, "admin123")
      ).rejects.toThrow("Event already exists");

      expect(Event.create).not.toHaveBeenCalled();
    });

    it("should propagate database errors during duplicate check", async () => {
      Event.findOne.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        createEvent(validEvent, "admin123")
      ).rejects.toThrow("Database error");

      expect(Event.create).not.toHaveBeenCalled();
    });

    it("should propagate database errors during event creation", async () => {
      Event.findOne.mockResolvedValue(null);
      Event.create.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        createEvent(validEvent, "admin123")
      ).rejects.toThrow("Database error");
    });
  });

  // GET ALL EVENTS
  describe("Get All Events", () => {
    it("should return all events", async () => {
      const events = [
        { _id: "event1", title: "Event 1" },
        { _id: "event2", title: "Event 2" },
      ];

      Event.find.mockResolvedValue(events);

      const result = await getAllEvents();

      expect(Event.find).toHaveBeenCalledWith();
      expect(result).toEqual(events);
    });

    it("should return an empty array when no events exist", async () => {
      Event.find.mockResolvedValue([]);

      const result = await getAllEvents();

      expect(result).toEqual([]);
    });

    it("should propagate database errors", async () => {
      Event.find.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        getAllEvents()
      ).rejects.toThrow("Database error");
    });
  });

  // GET EVENT BY ID
  describe("Get Event By ID", () => {
    it("should return an event when it exists", async () => {
      const event = {
        _id: "event123",
        ...validEvent,
      };

      Event.findById.mockResolvedValue(event);

      const result = await getEventById("event123");

      expect(Event.findById).toHaveBeenCalledWith("event123");
      expect(result).toEqual(event);
    });

    it("should throw an error when the event does not exist", async () => {
      Event.findById.mockResolvedValue(null);

      await expect(
        getEventById("invalid123")
      ).rejects.toThrow("Event doesn't exist!");
    });

    it("should propagate database errors", async () => {
      Event.findById.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        getEventById("event123")
      ).rejects.toThrow("Database error");
    });
  });

  // UPDATE EVENT
  describe("Update Event", () => {
    it("should update an event successfully", async () => {
      const existingEvent = {
        ...validEvent,
        toObject: () => ({ ...validEvent }),
      };

      const updatedEvent = {
        _id: "event123",
        ...validEvent,
        title: "Updated Tech Conference",
      };

      Event.findById.mockResolvedValue(existingEvent);
      Event.findByIdAndUpdate.mockResolvedValue(updatedEvent);

      const result = await updateEvent("event123", {
        title: "Updated Tech Conference",
      });

      expect(Event.findById).toHaveBeenCalledWith("event123");

      expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
        "event123",
        {
          $set: {
            title: "Updated Tech Conference",
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      expect(result).toEqual(updatedEvent);
    });

    it("should throw an error when the event does not exist", async () => {
      Event.findById.mockResolvedValue(null);

      await expect(
        updateEvent("invalid123", {
          title: "Updated Event",
        })
      ).rejects.toThrow("Event doesn't exist!");

      expect(Event.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("should reject total seats below existing available seats", async () => {
      const existingEvent = {
        ...validEvent,
        toObject: () => ({ ...validEvent }),
      };

      Event.findById.mockResolvedValue(existingEvent);

      await expect(
        updateEvent("event123", {
          totalSeats: 50,
        })
      ).rejects.toThrow(
        "Available seats cannot exceed total seats."
      );

      expect(Event.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("should reject available seats above existing total seats", async () => {
      const existingEvent = {
        ...validEvent,
        toObject: () => ({ ...validEvent }),
      };

      Event.findById.mockResolvedValue(existingEvent);

      await expect(
        updateEvent("event123", {
          availableSeats: 150,
        })
      ).rejects.toThrow(
        "Available seats cannot exceed total seats."
      );

      expect(Event.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("should propagate database errors during event lookup", async () => {
      Event.findById.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        updateEvent("event123", {
          title: "Updated Event",
        })
      ).rejects.toThrow("Database error");
    });

    it("should propagate database errors during update", async () => {
      Event.findById.mockResolvedValue({
        ...validEvent,
        toObject: () => ({ ...validEvent }),
      });

      Event.findByIdAndUpdate.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        updateEvent("event123", {
          title: "Updated Event",
        })
      ).rejects.toThrow("Database error");
    });
  });

  // DELETE EVENT
  describe("Delete Event", () => {
    it("should delete an event successfully", async () => {
      const deletedEvent = {
        _id: "event123",
        ...validEvent,
      };

      Event.findByIdAndDelete.mockResolvedValue(deletedEvent);

      const result = await deleteEvent("event123");

      expect(Event.findByIdAndDelete).toHaveBeenCalledWith(
        "event123"
      );

      expect(result).toEqual(deletedEvent);
    });

    it("should throw an error when the event does not exist", async () => {
      Event.findByIdAndDelete.mockResolvedValue(null);

      await expect(
        deleteEvent("invalid123")
      ).rejects.toThrow("Event doesn't exist!");
    });

    it("should propagate database errors", async () => {
      Event.findByIdAndDelete.mockRejectedValue(
        new Error("Database error")
      );

      await expect(
        deleteEvent("event123")
      ).rejects.toThrow("Database error");
    });
  });
});
