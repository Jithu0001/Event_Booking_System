const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = require("../../src/app");
const User = require("../../src/models/User");
const connectDatabase = require("../../src/config/database");

describe("Auth API - Login Integration Tests", () => {
  const password = "password123";
  const testEmail = `login.test.${Date.now()}@example.com`;

  let testUserId;

  beforeAll(async () => {
    await connectDatabase();

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: "Login Test User",
      email: testEmail,
      password: hashedPassword,
      role: "user",
    });

    testUserId = user._id;
  });

  afterAll(async () => {
    if (testUserId) {
      await User.deleteOne({ _id: testUserId });
    }

    await mongoose.disconnect();
  });

  it("should login successfully with valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testEmail,
      password,
    });
    console.log("Login response:", response.body);
    console.log("JWT_SECRET exists:", Boolean(process.env.JWT_SECRET));
    console.log("JWT_EXPIRES_IN:", process.env.JWT_EXPIRES_IN);
    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      status: "success",
      message: "Login successful",
      data: {
        user: {
          name: "Login Test User",
          email: testEmail,
          role: "user",
        },
      },
    });

    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.user).not.toHaveProperty("password");

    const decodedToken = jwt.verify(
      response.body.data.token,
      process.env.JWT_SECRET,
    );

    expect(decodedToken.userId).toBe(testUserId.toString());
    expect(decodedToken.role).toBe("user");
  });

  it("should reject login when the email does not exist", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "unknown@example.com",
      password,
    });

    expect(response.status).toBe(401);
  });

  it("should reject login when the password is incorrect", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testEmail,
      password: "wrongpassword",
    });

    expect(response.status).toBe(401);
  });

  it("should reject login when email is missing", async () => {
    const response = await request(app).post("/api/auth/login").send({
      password,
    });

    expect(response.status).toBe(400);
  });

  it("should reject login when password is missing", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: testEmail,
    });

    expect(response.status).toBe(400);
  });

  it("should reject login when email format is invalid", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "invalid-email",
      password,
    });

    expect(response.status).toBe(400);
  });
});
