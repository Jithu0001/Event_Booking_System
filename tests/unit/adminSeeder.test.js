
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../../src/models/User");
const connectDatabase = require("../../src/config/database");
const { seedAdmin } = require("../../src/seed/adminSeeder");

jest.mock("mongoose");
jest.mock("bcryptjs");
jest.mock("../../src/models/User", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));
jest.mock("../../src/config/database");

describe("Admin Seeder", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.ADMIN_NAME = "Test Admin";
    process.env.ADMIN_EMAIL = "admin@example.com";
    process.env.ADMIN_PASSWORD = "adminPassword123";

    connectDatabase.mockResolvedValue();
    mongoose.disconnect.mockResolvedValue();
    bcrypt.hash.mockResolvedValue("hashedAdminPassword");
  });

  afterAll(() => {
    delete process.env.ADMIN_NAME;
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });

  it("should connect to the database before seeding", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({});

    await seedAdmin();

    expect(connectDatabase).toHaveBeenCalledTimes(1);
  });

  it("should create an admin if no admin exists", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({});

    await seedAdmin();

    expect(User.findOne).toHaveBeenCalledWith({
      role: "admin",
    });

    expect(User.create).toHaveBeenCalledWith({
      name: "Test Admin",
      email: "admin@example.com",
      password: "hashedAdminPassword",
      role: "admin",
    });
  });

  it("should hash the admin password before saving", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({});

    await seedAdmin();

    expect(bcrypt.hash).toHaveBeenCalledWith(
      "adminPassword123",
      10
    );

    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        password: "hashedAdminPassword",
      })
    );
  });

  it("should not create another admin if one already exists", async () => {
    User.findOne.mockResolvedValue({
      _id: "existing-admin",
      role: "admin",
    });

    await seedAdmin();

    expect(User.create).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
  });

  it("should disconnect from the database after successful seeding", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({});

    await seedAdmin();

    expect(mongoose.disconnect).toHaveBeenCalledTimes(1);
  });

  it("should disconnect from the database if admin creation fails", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockRejectedValue(
      new Error("Admin creation failed")
    );

    await expect(seedAdmin()).rejects.toThrow(
      "Admin creation failed"
    );

    expect(mongoose.disconnect).toHaveBeenCalledTimes(1);
  });

  it("should propagate database connection errors", async () => {
    connectDatabase.mockRejectedValue(
      new Error("Database connection failed")
    );

    await expect(seedAdmin()).rejects.toThrow(
      "Database connection failed"
    );

    expect(User.findOne).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });
});
