
const errorHandler = require("../../src/middleware/errorHandler");

describe("Error Handler Middleware", () => {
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

  it("should return 401 for invalid credentials", () => {
    const error = new Error("Invalid email or password");

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "error",
        message: "Invalid email or password",
      })
    );
  });

  it("should return 500 for unexpected errors", () => {
    const error = new Error("Something went wrong");

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "error",
        message: "Internal server error",
      })
    );
  });
});
