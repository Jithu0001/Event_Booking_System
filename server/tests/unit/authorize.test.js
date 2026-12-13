
const authorize = require("../../src/middleware/authorize");

describe("Authorization Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  it("should allow an admin to access an admin-only route", () => {
    req.user = {
      userId: "admin123",
      role: "admin",
    };

    authorize("admin")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should reject a regular user accessing an admin-only route", () => {
    req.user = {
      userId: "user123",
      role: "user",
    };

    authorize("admin")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.any(String),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject a request without authenticated user information", () => {
    authorize("admin")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should allow users with any of the permitted roles", () => {
    req.user = {
      userId: "user123",
      role: "user",
    };

    authorize("user", "admin")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should reject a user with an unsupported role", () => {
    req.user = {
      userId: "guest123",
      role: "guest",
    };

    authorize("user", "admin")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
