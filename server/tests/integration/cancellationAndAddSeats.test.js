const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const app = require("../../src/app");

const User = require("../../src/models/User");
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");

describe("Booking cancellation and add seats API", () => {
  let admin;
  let user;
  let otherUser;

  let adminToken;
  let userToken;
  let otherToken;

  let event;
  let booking;

  const unique = `${Date.now()}${Math.floor(Math.random() * 10000)}`;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    [admin, user, otherUser] = await User.create([
      {
        name: "Seat Admin",
        email: `seat-admin-${unique}@test.com`,
        password: "hashed",
        role: "admin",
      },
      {
        name: "Seat User",
        email: `seat-user-${unique}@test.com`,
        password: "hashed",
        role: "user",
      },
      {
        name: "Other User",
        email: `seat-other-${unique}@test.com`,
        password: "hashed",
        role: "user",
      },
    ]);

    const token = (u) =>
      jwt.sign(
        {
          userId: u._id.toString(),
          role: u.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

    adminToken = token(admin);
    userToken = token(user);
    otherToken = token(otherUser);
  });

  beforeEach(async () => {
    await Booking.deleteMany({
      user: { $in: [user._id, otherUser._id] },
    });

    await Event.deleteMany({
      eventCode: `CANCEL-${unique}`,
    });

    event = await Event.create({
      title: "Cancellation Test Event",
      description: "Integration test",
      eventCode: `CANCEL-${unique}`,
      date: new Date(Date.now() + 86400000),
      venue: "Test Venue",
      price: 250,
      totalSeats: 10,
      availableSeats: 10,
      createdBy: admin._id,
    });

    booking = await Booking.create({
      user: user._id,
      event: event._id,
      quantity: 2,
      pricePerTicket: 250,
      totalPrice: 500,
      status: "confirmed",
    });

    await Event.findByIdAndUpdate(event._id, {
      $inc: { availableSeats: -2 },
    });
  });

  afterAll(async () => {
    await Booking.deleteMany({
      user: { $in: [user._id, otherUser._id] },
    });

    await Event.deleteMany({
      eventCode: `CANCEL-${unique}`,
    });

    await User.deleteMany({
      _id: { $in: [admin._id, user._id, otherUser._id] },
    });

    await mongoose.disconnect();
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("cancels the owner's booking and restores seats", async () => {
      const response = await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.booking.status).toBe("cancelled");

      const updatedEvent = await Event.findById(event._id);

      expect(updatedEvent.availableSeats).toBe(10);
    });

    it("rejects cancellation by another user", async () => {
      const response = await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(response.status).toBe(404);

      const updatedEvent = await Event.findById(event._id);

      expect(updatedEvent.availableSeats).toBe(8);
    });

    it("rejects a second cancellation", async () => {
      await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`)
        .expect(200);

      const response = await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(409);

      const updatedEvent = await Event.findById(event._id);

      expect(updatedEvent.availableSeats).toBe(10);
    });

    it("rejects unauthenticated cancellation", async () => {
      await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .expect(401);
    });

    it("allows only one of two concurrent cancellation requests to restore seats", async () => {
      const responses = await Promise.all([
        request(app)
          .post(`/api/bookings/${booking._id}/cancel`)
          .set("Authorization", `Bearer ${userToken}`),

        request(app)
          .post(`/api/bookings/${booking._id}/cancel`)
          .set("Authorization", `Bearer ${userToken}`),
      ]);

      expect(
        responses.filter((response) => response.status === 200)
      ).toHaveLength(1);

      const updatedEvent = await Event.findById(event._id);

      expect(updatedEvent.availableSeats).toBe(10);
    });

    it("rejects cancellation after event start", async () => {
      await Event.findByIdAndUpdate(event._id, {
        $set: {
          date: new Date(Date.now() - 1000),
        },
      });

      const response = await request(app)
        .post(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);

      const updatedBooking = await Booking.findById(booking._id);
      const updatedEvent = await Event.findById(event._id);

      expect(updatedBooking.status).toBe("confirmed");
      expect(updatedEvent.availableSeats).toBe(8);
    });

    it("rejects invalid booking IDs", async () => {
      const response = await request(app)
        .post("/api/bookings/not-an-id/cancel")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/events/:id/add-seats", () => {
    it("adds seats for an admin and preserves booked seats", async () => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.data.event.totalSeats).toBe(60);
      expect(response.body.data.event.availableSeats).toBe(58);
    });

    it("rejects adding seats by a regular user", async () => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 5 });

      expect(response.status).toBe(403);
    });

    it("rejects unauthenticated requests", async () => {
      await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .send({ seats: 5 })
        .expect(401);
    });

    it.each([0, -1, 1.5, "five"])(
      "rejects invalid seat amount: %s",
      async (seats) => {
        const response = await request(app)
          .post(`/api/events/${event._id}/add-seats`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ seats });

        expect(response.status).toBe(400);

        const updatedEvent = await Event.findById(event._id);

        expect(updatedEvent.totalSeats).toBe(10);
      }
    );

    it("rejects unknown fields", async () => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          seats: 5,
          totalSeats: 1000,
        });

      expect(response.status).toBe(400);
    });

    it("returns 404 for a missing event", async () => {
      const missingEventId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(`/api/events/${missingEventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 5 });

      expect(response.status).toBe(404);
    });
  });
});