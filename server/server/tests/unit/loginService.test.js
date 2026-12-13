
const User = require("../../src/models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../../src/utils/generateToken");

const { loginUser } = require("../../src/services/authService");

jest.mock("../../src/models/User");
jest.mock("bcryptjs");
jest.mock("../../src/utils/generateToken");

describe("Auth Service - Login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const loginData = {
    email: "john@example.com",
    password: "password123",
  };

  const existingUser = {
    _id: "user123",
    name: "John",
    email: "john@example.com",
    password: "hashedPassword123",
    role: "user",
    toObject: jest.fn().mockReturnValue({
      _id: "user123",
      name: "John",
      email: "john@example.com",
      password: "hashedPassword123",
      role: "user",
    }),
  };

  it("should login successfully with valid credentials", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);
    generateToken.mockReturnValue("mocked-jwt-token");

    const result = await loginUser(loginData);

    expect(User.findOne).toHaveBeenCalledWith({
      email: loginData.email,
    });

    expect(bcrypt.compare).toHaveBeenCalledWith(
      loginData.password,
      existingUser.password
    );

    expect(generateToken).toHaveBeenCalledWith(existingUser);

    expect(result).toMatchObject({
      user: {
        _id: "user123",
        name: "John",
        email: "john@example.com",
        role: "user",
      },
      token: "mocked-jwt-token",
    });

    expect(result.user).not.toHaveProperty("password");
  });

  it("should reject login if user does not exist", async () => {
    User.findOne.mockResolvedValue(null);

    await expect(loginUser(loginData)).rejects.toThrow(
      "Invalid email or password"
    );

    expect(bcrypt.compare).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
  });

  it("should reject login if password is incorrect", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(false);

    await expect(loginUser(loginData)).rejects.toThrow(
      "Invalid email or password"
    );

    expect(generateToken).not.toHaveBeenCalled();
  });

  it("should not expose the password in the returned user object", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);
    generateToken.mockReturnValue("mocked-jwt-token");

    const result = await loginUser(loginData);

    expect(result.user).not.toHaveProperty("password");
  });

  it("should propagate database errors", async () => {
    User.findOne.mockRejectedValue(
      new Error("Database connection failed")
    );

    await expect(loginUser(loginData)).rejects.toThrow(
      "Database connection failed"
    );

    expect(bcrypt.compare).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
  });

  it("should propagate password comparison errors", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockRejectedValue(
      new Error("Password comparison failed")
    );

    await expect(loginUser(loginData)).rejects.toThrow(
      "Password comparison failed"
    );

    expect(generateToken).not.toHaveBeenCalled();
  });

  it("should propagate JWT generation errors", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);

    generateToken.mockImplementation(() => {
      throw new Error("JWT generation failed");
    });

    await expect(loginUser(loginData)).rejects.toThrow(
      "JWT generation failed"
    );
  });
});
