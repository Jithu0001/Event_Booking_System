const bcrypt = require("bcryptjs");
const User = require("../models/User");
const mongoose = require("mongoose");
const connectDatabase = require("../config/database");

async function seedAdmin() {
  // Connect to MongoDB
  await connectDatabase();

  try {
    console.log("Connected to MongoDB successfully!");

    // Check whether an admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("Admin already exists. Skipping seed.");
      return false;
    }

    // Hash the admin password
    const hashedPass = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      10
    );

    // Create the admin
    await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: hashedPass,
      role: "admin",
    });

    console.log("Admin created successfully!");
    return true;

  } finally {
    // Always disconnect after successful connection
    await mongoose.disconnect();
  }
}

module.exports = { seedAdmin };