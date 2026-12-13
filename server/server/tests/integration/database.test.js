
const mongoose = require("mongoose");
const connectDatabase = require("../../src/config/database");

jest.setTimeout(30000);

describe("MongoDB Atlas Integration", () => {
  afterAll(async () => {
    await mongoose.disconnect();
  });

  test("should establish a real connection to MongoDB Atlas", async () => {
    await connectDatabase();

    expect(mongoose.connection.readyState).toBe(1);
  });

  test("should connect to the dedicated test database", () => {
    expect(mongoose.connection.name).toBe("event_booking_test");
  });
});
