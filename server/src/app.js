const express = require("express");
const app = express();
const authRoutes = require("./routes/authRoutes");

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Event Booking API is successfully running",
  });
});
app.use("/api/auth", authRoutes);

module.exports = app;
