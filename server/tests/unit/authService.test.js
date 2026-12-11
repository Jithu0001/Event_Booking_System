const User = require("../../src/models/User");
const bcrypt = require("bcryptjs");
const { registerUser } = require("../../src/services/authService");
const jwt = require("jsonwebtoken");

jest.mock("../../src/models/User");
jest.mock("bcryptjs");

describe("Auth Service - Registration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      const userData = {
        name: "John",
        email: "john@gmail.com",
        password: "password123",
      };

      const hashedPassword = "hashed_password";

      const savedUser = {
        _id: "user123",
        name: "John",
        email: "john1@gmail.com",
        role: "user",
        toObject: function () {
          return {
            _id: this._id,
            name: this.name,
            email: this.email,
            role: this.role,
          };
        },
      };

      User.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue(hashedPassword);
      User.create.mockResolvedValue(savedUser);

      const result = await registerUser(userData);

      expect(User.findOne).toHaveBeenCalledWith({
        email: "john@gmail.com",
      });

      expect(bcrypt.hash).toHaveBeenCalledWith(
        "password123",
        expect.any(Number),
      );

      expect(User.create).toHaveBeenCalledWith({
        name: "John",
        email: "john@gmail.com",
        password: hashedPassword,
        role: "user",
      });

      expect(result).toEqual({
        _id: "user123",
        name: "John",
        email: "john1@gmail.com",
        role: "user",
      });
    });

    it("should reject registration if email already exists", async () => {
      const userData = {
        name: "John",
        email: "john@gmail.com",
        password: "password123",
      };

      User.findOne.mockResolvedValue({
        _id: "existingUser123",
        email: "john@gmail.com",
      });

      await expect(registerUser(userData)).rejects.toThrow(
        "Email already registered",
      );

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(User.create).not.toHaveBeenCalled();
    });

    it("should never allow public registration to create an admin", async () => {
      const userData = {
        name: "John",
        email: "john@gmail.com",
        password: "password123",
        role: "admin",
      };

      User.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue("hashed_password");

      const savedUser = {
        _id: "user123",
        name: "John",
        email: "john@gmail.com",
        role: "user",
        toObject: function () {
          return {
            _id: this._id,
            name: this.name,
            email: this.email,
            role: this.role,
          };
        },
      };

      User.create.mockResolvedValue(savedUser);

      await registerUser(userData);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          role: "user",
        }),
      );

      expect(User.create).not.toHaveBeenCalledWith(
        expect.objectContaining({
          role: "admin",
        }),
      );
    });

    it("should propagate database errors", async () => {
      const userData = {
        name: "John",
        email: "john@gmail.com",
        password: "password123",
      };

      User.findOne.mockRejectedValue(new Error("Database error"));

      await expect(registerUser(userData)).rejects.toThrow("Database error");
    });

    it("should not return the password in the response", async () => {
    const userData = {
        name: "John",
        email: "john@gmail.com",
        password: "password123"
    };

    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue("hashed_password");

    User.create.mockResolvedValue({
        _id: "user123",
        name: "John",
        email: "john@gmail.com",
        password: "hashed_password",
        role: "user",
        toObject() {
            return {
                _id: "user123",
                name: "John",
                email: "john@gmail.com",
                password: "hashed_password",
                role: "user"
            };
        }
    });

    const result = await registerUser(userData);

    expect(result).not.toHaveProperty("password");
});
  });
});

const { loginUser } = require("../../src/services/authService");

jest.mock("../../src/models/User");
jest.mock("bcryptjs");
jest.mock("jsonwebtoken");

describe("Auth Service - Login", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const loginData = {
    email: "john@example.com",
    password: "password123"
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
      role: "user"
    })
  };

  it("should login successfully with valid credentials", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("mocked-jwt-token");

    const result = await loginUser(loginData);

    expect(User.findOne).toHaveBeenCalledWith({
      email: loginData.email
    });

    expect(bcrypt.compare).toHaveBeenCalledWith(
      loginData.password,
      existingUser.password
    );

    expect(jwt.sign).toHaveBeenCalled();

    expect(result).toMatchObject({
      user: {
        _id: "user123",
        name: "John",
        email: "john@example.com",
        role: "user"
      },
      token: "mocked-jwt-token"
    });

    expect(result.user).not.toHaveProperty("password");
  });

  it("should reject login if user does not exist", async () => {
    User.findOne.mockResolvedValue(null);

    await expect(loginUser(loginData))
      .rejects
      .toThrow("Invalid email or password");

    expect(bcrypt.compare).not.toHaveBeenCalled();
    expect(jwt.sign).not.toHaveBeenCalled();
  });

  it("should reject login if password is incorrect", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(false);

    await expect(loginUser(loginData))
      .rejects
      .toThrow("Invalid email or password");

    expect(jwt.sign).not.toHaveBeenCalled();
  });

  it("should not expose the password in the returned user object", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("mocked-jwt-token");

    const result = await loginUser(loginData);

    expect(result.user).not.toHaveProperty("password");
  });

  it("should propagate database errors", async () => {
    User.findOne.mockRejectedValue(
      new Error("Database connection failed")
    );

    await expect(loginUser(loginData))
      .rejects
      .toThrow("Database connection failed");
  });

  it("should propagate password comparison errors", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockRejectedValue(
      new Error("Password comparison failed")
    );

    await expect(loginUser(loginData))
      .rejects
      .toThrow("Password comparison failed");
  });

  it("should propagate JWT generation errors", async () => {
    User.findOne.mockResolvedValue(existingUser);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockImplementation(() => {
      throw new Error("JWT generation failed");
    });

    await expect(loginUser(loginData))
      .rejects
      .toThrow("JWT generation failed");
  });

});
