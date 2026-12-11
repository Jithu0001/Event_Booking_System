
const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");
const connectDatabase = require("../../src/config/database");
const User = require("../../src/models/User");

describe("Auth API - Registration Integration Tests", () => {
    const testEmail = `registration-${Date.now()}@example.com`;

    beforeAll(async () => {
        await connectDatabase();
    });

    afterAll(async () => {
        await User.deleteMany({
            email: testEmail
        });

        await mongoose.disconnect();
    });

    describe("POST /api/auth/register", () => {
        it("should register a new user successfully", async () => {
            const response = await request(app)
                .post("/api/auth/register")
                .send({
                    name: "John",
                    email: testEmail,
                    password: "password123"
                });

            expect(response.status).toBe(201);

            expect(response.body).toMatchObject({
                status: "success",
                message: "User registered successfully",
                data: {
                    user: {
                        name: "John",
                        email: testEmail,
                        role: "user"
                    }
                }
            });

            expect(response.body.data.user).not.toHaveProperty("password");

            const savedUser = await User.findOne({
                email: testEmail
            });

            expect(savedUser).not.toBeNull();
            expect(savedUser.password).not.toBe("password123");

            const passwordMatches = await bcrypt.compare(
                "password123",
                savedUser.password
            );

            expect(passwordMatches).toBe(true);
        });

        it("should reject registration with invalid input", async () => {
            const response = await request(app)
                .post("/api/auth/register")
                .send({
                    name: "John",
                    email: "invalid-email",
                    password: "123"
                });

            expect(response.status).toBe(400);
        });
    });
});
