
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const app = require("../../src/app");
const Event = require("../../src/models/Event");
const User = require("../../src/models/User");

describe("Event Routes Integration Tests", () => {
  let admin;
  let user;
  let adminToken;
  let userToken;
  let createdEvent;

  const validEvent = {
    title: "Tech Conference 2027",
    description: "A technology conference",
    eventCode: "TECH2027",
    date: "2027-06-15T10:00:00.000Z",
    venue: "Hyderabad Convention Center",
    price: 500,
    totalSeats: 100,
    availableSeats: 100,
  };

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    admin = await User.create({
      name: "Test Admin",
      email: "admin_event_test@example.com",
      password: "hashedpassword",
      role: "admin",
    });

    user = await User.create({
      name: "Test User",
      email: "user_event_test@example.com",
      password: "hashedpassword",
      role: "user",
    });

    adminToken = jwt.sign(
      {
        userId: admin._id.toString(),
        role: "admin",
      },
      process.env.JWT_SECRET
    );

    userToken = jwt.sign(
      {
        userId: user._id.toString(),
        role: "user",
      },
      process.env.JWT_SECRET
    );
  });

  afterEach(async () => {
    await Event.deleteMany({
      eventCode: { $in: ["TECH2027", "UPDATED2027"] },
    });
  });

  afterAll(async () => {
    await Event.deleteMany({
      createdBy: admin._id,
    });

    await User.deleteMany({
      _id: { $in: [admin._id, user._id] },
    });

    await mongoose.disconnect();
  });

  // CREATE EVENT
  describe("POST /api/events", () => {
    it("should create an event successfully as admin", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe("success");
      expect(response.body.data.event.title).toBe(validEvent.title);
      expect(response.body.data.event.createdBy).toBe(admin._id.toString());

      createdEvent = response.body.data.event;
    });

    it("should reject event creation without authentication", async () => {
      const response = await request(app)
        .post("/api/events")
        .send(validEvent);

      expect(response.status).toBe(401);
    });

    it("should reject event creation by a normal user", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validEvent);

      expect(response.status).toBe(403);
    });

    it("should reject invalid event data", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          ...validEvent,
          price: -100,
        });

      expect(response.status).toBe(400);
    });

    it("should reject duplicate event codes", async () => {
      await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validEvent);

      expect(response.status).toBe(409);
    });
  });

  // GET ALL EVENTS
  describe("GET /api/events", () => {
    it("should return all events successfully", async () => {
      await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("success");
      expect(Array.isArray(response.body.data.events)).toBe(true);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app)
        .get("/api/events");

      expect(response.status).toBe(401);
    });
  });

  // GET EVENT BY ID
  describe("GET /api/events/:id", () => {
    it("should return an event by ID", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .get(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.event._id).toBe(event._id.toString());
    });

    it("should return an error when event does not exist", async () => {
      const response = await request(app)
        .get(`/api/events/${new mongoose.Types.ObjectId()}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(404);
    });

    it("should reject an invalid event ID", async () => {
      const response = await request(app)
        .get("/api/events/invalid-id")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });
  });

  // UPDATE EVENT
  describe("PATCH /api/events/:id", () => {
    it("should update an event successfully as admin", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .patch(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Updated Tech Conference",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.event.title).toBe(
        "Updated Tech Conference"
      );
    });

    it("should reject updates by normal users", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .patch(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          title: "Unauthorized Update",
        });

      expect(response.status).toBe(403);
    });

    it("should reject updates without authentication", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .patch(`/api/events/${event._id}`)
        .send({
          title: "Unauthorized Update",
        });

      expect(response.status).toBe(401);
    });

    it("should reject invalid update data", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .patch(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          price: -100,
        });

      expect(response.status).toBe(400);
    });
  });

  // DELETE EVENT
  describe("DELETE /api/events/:id", () => {
    it("should delete an event successfully as admin", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("success");

      const deletedEvent = await Event.findById(event._id);
      expect(deletedEvent).toBeNull();
    });

    it("should reject deletion by normal users", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it("should reject deletion without authentication", async () => {
      const event = await Event.create({
        ...validEvent,
        createdBy: admin._id,
      });

      const response = await request(app)
        .delete(`/api/events/${event._id}`);

      expect(response.status).toBe(401);
    });
  });
});
