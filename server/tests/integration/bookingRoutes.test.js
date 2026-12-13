
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");
const User = require("../../src/models/User");
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");

describe("Booking API Integration Tests", () => {
  let user;
  let anotherUser;
  let userToken;
  let anotherUserToken;
  let event;

  const createEventData = () => ({
    title: "Testing Conference",
    description: "A conference for testing booking functionality",
    eventCode: `TEST${Date.now()}${Math.floor(Math.random() * 10000)}`,
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    venue: "Hyderabad",
    price: 500,
    totalSeats: 10,
    availableSeats: 10,
  });

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    const hashedPassword = await bcrypt.hash("Password123", 10);

    user = await User.create({
      name: "Booking User",
      email: `booking${Date.now()}@test.com`,
      password: hashedPassword,
      role: "user",
    });

    anotherUser = await User.create({
      name: "Another User",
      email: `another${Date.now()}@test.com`,
      password: hashedPassword,
      role: "user",
    });

    userToken = jwt.sign(
      { userId: user._id.toString(), role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    anotherUserToken = jwt.sign(
      { userId: anotherUser._id.toString(), role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
  });

  beforeEach(async () => {
    await Booking.deleteMany({
      user: { $in: [user._id, anotherUser._id] },
    });

    await Event.deleteMany({
      eventCode: /^TEST/,
    });

    event = await Event.create({
      ...createEventData(),
      createdBy: user._id,
    });
  });

  afterAll(async () => {
    await Booking.deleteMany({
      user: { $in: [user._id, anotherUser._id] },
    });

    await Event.deleteMany({
      eventCode: /^TEST/,
    });

    await User.deleteMany({
      _id: { $in: [user._id, anotherUser._id] },
    });

    await mongoose.disconnect();
  });

  describe("POST /api/bookings", () => {
    it("should create a booking successfully", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          quantity: 2,
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.status).toBe("success");
      expect(response.body.data.booking.quantity).toBe(2);
      expect(response.body.data.booking.totalPrice).toBe(1000);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(8);

      const savedBooking = await Booking.findOne({
        user: user._id,
        event: event._id,
      });

      expect(savedBooking).not.toBeNull();
      expect(savedBooking.pricePerTicket).toBe(500);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .send({
          eventId: event._id.toString(),
          quantity: 2,
        });

      expect(response.statusCode).toBe(401);
    });

    it("should reject invalid event IDs", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: "invalid-id",
          quantity: 2,
        });

      expect(response.statusCode).toBe(400);
    });

    it("should reject quantity less than 1", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          quantity: 0,
        });

      expect(response.statusCode).toBe(400);
    });

    it("should reject decimal quantities", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          quantity: 1.5,
        });

      expect(response.statusCode).toBe(400);
    });

    it("should reject missing event IDs", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ quantity: 2 });

      expect(response.statusCode).toBe(400);
    });

    it("should reject unexpected fields", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          quantity: 2,
          userId: anotherUser._id.toString(),
        });

      expect(response.statusCode).toBe(400);
    });

    it("should reject booking for a nonexistent event", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: new mongoose.Types.ObjectId().toString(),
          quantity: 2,
        });

      expect(response.statusCode).toBe(404);
    });

    it("should reject booking for a past event", async () => {
      const pastEvent = await Event.create({
        ...createEventData(),
        eventCode: `PAST${Date.now()}`,
        date: new Date(Date.now() - 24 * 60 * 60 * 1000),
        createdBy: user._id,
      });

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: pastEvent._id.toString(),
          quantity: 1,
        });

      expect(response.statusCode).toBe(400);
    });

    it("should reject booking when seats are insufficient", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          quantity: 11,
        });

      expect(response.statusCode).toBe(400);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(10);
    });

    it("should reject invalid JWT", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", "Bearer invalid-token")
        .send({
          eventId: event._id.toString(),
          quantity: 1,
        });

      expect(response.statusCode).toBe(401);
    });
  });

  describe("GET /api/bookings/my-bookings", () => {
    it("should return only the logged-in user's bookings", async () => {
      await Booking.create({
        user: user._id,
        event: event._id,
        quantity: 2,
        pricePerTicket: 500,
        totalPrice: 1000,
      });

      const response = await request(app)
        .get("/api/bookings/my-bookings")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.bookings).toHaveLength(1);
    });

    it("should return an empty array when there are no bookings", async () => {
      const response = await request(app)
        .get("/api/bookings/my-bookings")
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.bookings).toEqual([]);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app)
        .get("/api/bookings/my-bookings");

      expect(response.statusCode).toBe(401);
    });
  });

  describe("GET /api/bookings/:id", () => {
    let booking;

    beforeEach(async () => {
      booking = await Booking.create({
        user: user._id,
        event: event._id,
        quantity: 2,
        pricePerTicket: 500,
        totalPrice: 1000,
      });
    });

    it("should return a booking belonging to the user", async () => {
      const response = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.booking._id).toBe(
        booking._id.toString()
      );
    });

    it("should not allow access to another user's booking", async () => {
      const response = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should reject invalid booking IDs", async () => {
      const response = await request(app)
        .get("/api/bookings/invalid-id")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.statusCode).toBe(400);
    });

    it("should return 404 for nonexistent bookings", async () => {
      const response = await request(app)
        .get(`/api/bookings/${new mongoose.Types.ObjectId()}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.statusCode).toBe(404);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app)
        .get(`/api/bookings/${booking._id}`);

      expect(response.statusCode).toBe(401);
    });
  });
});
