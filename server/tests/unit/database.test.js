
const mongoose = require("mongoose");
const connectDatabase = require("../../src/config/database");

describe("Database Connection", () => {
  const originalMongoUri = process.env.MONGODB_URI;

  beforeEach(() => {
    jest.spyOn(mongoose, "connect");

    process.env.MONGODB_URI =
      "mongodb+srv://test-user:test-password@example.mongodb.net/event_booking_test";
  });

  afterEach(() => {
    if (originalMongoUri === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = originalMongoUri;
    }

    jest.restoreAllMocks();
  });

  describe("connectDatabase", () => {
    test("should connect successfully with a valid MongoDB URI", async () => {
      mongoose.connect.mockResolvedValueOnce(mongoose);

      await connectDatabase();

      expect(mongoose.connect).toHaveBeenCalledWith(
        process.env.MONGODB_URI
      );
      expect(mongoose.connect).toHaveBeenCalledTimes(1);
    });

    test("should throw an error when MongoDB URI is missing", async () => {
      delete process.env.MONGODB_URI;

      await expect(connectDatabase()).rejects.toThrow(
        "MONGODB_URI is not defined"
      );

      expect(mongoose.connect).not.toHaveBeenCalled();
    });

    test("should propagate MongoDB connection errors", async () => {
      const connectionError = new Error("MongoDB connection failed");

      mongoose.connect.mockRejectedValueOnce(connectionError);

      await expect(connectDatabase()).rejects.toThrow(
        "MongoDB connection failed"
      );
    });
  });
});
