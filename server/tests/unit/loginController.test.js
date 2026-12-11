
const authService = require("../../src/services/authService");
const loginController = require("../../src/controllers/authController");

jest.mock("../../src/services/authService");

describe("Auth Controller - Login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const req = {
    body: {
      email: "john@example.com",
      password: "password123"
    }
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  };

  const next = jest.fn();

  it("should login successfully and return user with token", async () => {
    const loginResult = {
      user: {
        _id: "user123",
        name: "John",
        email: "john@example.com",
        role: "user"
      },
      token: "mocked-jwt-token"
    };

    authService.loginUser.mockResolvedValue(loginResult);

    await loginController.login(req, res, next);

    expect(authService.loginUser).toHaveBeenCalledWith(req.body);

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      status: "success",
      message: "Login successful",
      data: loginResult
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("should forward authentication errors to error middleware", async () => {
    const error = new Error("Invalid email or password");

    authService.loginUser.mockRejectedValue(error);

    await loginController.login(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it("should forward unexpected errors to error middleware", async () => {
    const error = new Error("Internal server error");

    authService.loginUser.mockRejectedValue(error);

    await loginController.login(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
