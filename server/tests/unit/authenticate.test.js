
const jwt = require("jsonwebtoken");
const authenticate = require("../../src/middleware/authenticate");

jest.mock("jsonwebtoken");

describe("Authentication Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = { headers: {} };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  it("should authenticate a valid JWT token", () => {
    const decodedToken = {
      userId: "user123",
      role: "user",
    };

    req.headers.authorization = "Bearer valid-token";
    jwt.verify.mockReturnValue(decodedToken);

    authenticate(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith(
      "valid-token",
      process.env.JWT_SECRET
    );
    expect(req.user).toEqual(decodedToken);
    expect(next).toHaveBeenCalled();
  });

  it("should reject a request without an authorization header", () => {
    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an invalid authorization format", () => {
    req.headers.authorization = "InvalidToken";

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an invalid JWT token", () => {
    req.headers.authorization = "Bearer invalid-token";

    jwt.verify.mockImplementation(() => {
      throw new Error("invalid token");
    });

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an expired JWT token", () => {
    req.headers.authorization = "Bearer expired-token";

    jwt.verify.mockImplementation(() => {
      throw new Error("jwt expired");
    });

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
