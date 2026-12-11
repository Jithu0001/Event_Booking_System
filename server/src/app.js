const express = require("express");
const app = express();


app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Event Booking API is successfully running",
  });



});
module.exports = app;
