const User = require("../../src/models/User");
const bcrypt = require("bcryptjs");
const { registerUser } = require("../../src/services/authService");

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
