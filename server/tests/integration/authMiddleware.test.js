
const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../../src/app");

describe("Authentication & Authorization Integration Tests", () => {
  const generateTestToken = (role, expiresIn = "1h") => {
    return jwt.sign(
      {
        userId: `${role}123`,
        role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn,
      }
    );
  };

  describe("GET /api/test/protected", () => {
    it("should allow access with a valid JWT", async () => {
      const token = generateTestToken("user");

      const response = await request(app)
        .get("/api/test/protected")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        status: "success",
        user: {
          userId: "user123",
          role: "user",
        },
      });
    });

    it("should reject requests without a token", async () => {
      const response = await request(app)
        .get("/api/test/protected");

      expect(response.status).toBe(401);
    });

    it("should reject requests with an invalid token", async () => {
      const response = await request(app)
        .get("/api/test/protected")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });

    it("should reject requests with an expired token", async () => {
      const token = generateTestToken("user", "-1s");

      const response = await request(app)
        .get("/api/test/protected")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/test/admin", () => {
    it("should allow an admin to access the endpoint", async () => {
      const token = generateTestToken("admin");

      const response = await request(app)
        .get("/api/test/admin")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
    });

    it("should reject a regular user accessing the admin endpoint", async () => {
      const token = generateTestToken("user");

      const response = await request(app)
        .get("/api/test/admin")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(403);
    });

    it("should reject an unauthenticated request", async () => {
      const response = await request(app)
        .get("/api/test/admin");

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/test/shared", () => {
    it("should allow a regular user to access the endpoint", async () => {
      const token = generateTestToken("user");

      const response = await request(app)
        .get("/api/test/shared")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
    });

    it("should allow an admin to access the endpoint", async () => {
      const token = generateTestToken("admin");

      const response = await request(app)
        .get("/api/test/shared")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
    });

    it("should reject an unauthenticated request", async () => {
      const response = await request(app)
        .get("/api/test/shared");

      expect(response.status).toBe(401);
    });
  });
});
