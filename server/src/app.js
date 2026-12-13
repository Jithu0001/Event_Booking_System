const express = require("express");
const app = express();
const authRoutes = require("./routes/authRoutes");
const authenticate = require("./middleware/authenticate");
const authorize = require('./middleware/authorize')
const errorHandler = require('./middleware/errorHandler');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require("./routes/bookingRoutes");
app.use(express.json());

const cors = require("cors");

const allowedOrigins = [
  "https://client-eight-swart-47.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Event Booking API is successfully running",
  });
});
app.use("/api/auth", authRoutes);

app.get("/api/test/protected", authenticate, (req, res) => {
  return res.status(200).json({
    status: "success",
    user: req.user,
  });
});
app.get("/api/test/admin",authenticate, authorize("admin"), (req, res) => {
  return res.status(200).json({
    status: "success",
    user: req.user,
  });

});
app.get("/api/test/shared",authenticate, authorize("admin", "user"), (req, res) => {
  return res.status(200).json({
    status: "success",
    user: req.user,
  });

});
  app.use("/api/events", eventRoutes);
  app.use("/api/bookings", bookingRoutes);
app.use(errorHandler);
module.exports = app;
