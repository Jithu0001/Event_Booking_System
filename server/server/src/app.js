const express = require("express");
const app = express();
const authRoutes = require("./routes/authRoutes");
const errorHandler = require('./middleware/errorHandler')
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Event Booking API is successfully running",
  });
});
app.use("/api/auth", authRoutes);
app.use(errorHandler);
module.exports = app;
