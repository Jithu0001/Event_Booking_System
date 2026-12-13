
const {
  createBooking,
  getMyBookings,
  getBookingById,
} = require("../../src/services/bookingService");

const {
  createBookingController,
  getMyBookingsController,
  getBookingByIdController,
} = require("../../src/controllers/bookingController");

jest.mock("../../src/services/bookingService", () => ({
  createBooking: jest.fn(),
  getMyBookings: jest.fn(),
  getBookingById: jest.fn(),
}));

describe("Booking Controller", () => {
  let req;
  let res;
  let next;

  const userId = "user123";
  const eventId = "event123";
  const bookingId = "booking123";

  const mockBooking = {
    _id: bookingId,
    user: userId,
    event: eventId,
    quantity: 2,
    pricePerTicket: 500,
    totalPrice: 1000,
    status: "confirmed",
  };

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      params: {},
      user: { userId },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  // CREATE BOOKING
  describe("createBookingController", () => {
    it("should create a booking successfully", async () => {
      req.body = { eventId, quantity: 2 };
      createBooking.mockResolvedValue(mockBooking);

      await createBookingController(req, res, next);

      expect(createBooking).toHaveBeenCalledWith(
        userId,
        eventId,
        2
      );

      expect(res.status).toHaveBeenCalledWith(201);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          data: { booking: mockBooking },
        })
      );

      expect(next).not.toHaveBeenCalled();
    });

    it("should use the authenticated user's ID, not the body user ID", async () => {
      req.body = {
        userId: "anotherUser",
        eventId,
        quantity: 2,
      };

      createBooking.mockResolvedValue(mockBooking);

      await createBookingController(req, res, next);

      expect(createBooking).toHaveBeenCalledWith(
        userId,
        eventId,
        2
      );
    });

    it("should forward service errors to next", async () => {
      req.body = { eventId, quantity: 2 };

      const error = new Error("Not enough seats available");
      createBooking.mockRejectedValue(error);

      await createBookingController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // GET MY BOOKINGS
  describe("getMyBookingsController", () => {
    it("should return all bookings of the authenticated user", async () => {
      const bookings = [mockBooking];

      getMyBookings.mockResolvedValue(bookings);

      await getMyBookingsController(req, res, next);

      expect(getMyBookings).toHaveBeenCalledWith(userId);

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          data: { bookings },
        })
      );

      expect(next).not.toHaveBeenCalled();
    });

    it("should return an empty array when the user has no bookings", async () => {
      getMyBookings.mockResolvedValue([]);

      await getMyBookingsController(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          data: { bookings: [] },
        })
      );
    });

    it("should forward service errors to next", async () => {
      const error = new Error("Database error");
      getMyBookings.mockRejectedValue(error);

      await getMyBookingsController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // GET BOOKING BY ID
  describe("getBookingByIdController", () => {
    it("should return a booking successfully", async () => {
      req.params.id = bookingId;

      getBookingById.mockResolvedValue(mockBooking);

      await getBookingByIdController(req, res, next);

      expect(getBookingById).toHaveBeenCalledWith(
        bookingId,
        userId
      );

      expect(res.status).toHaveBeenCalledWith(200);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "success",
          data: { booking: mockBooking },
        })
      );

      expect(next).not.toHaveBeenCalled();
    });

    it("should forward service errors to next", async () => {
      req.params.id = bookingId;

      const error = new Error("Booking doesn't exist!");
      getBookingById.mockRejectedValue(error);

      await getBookingByIdController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
