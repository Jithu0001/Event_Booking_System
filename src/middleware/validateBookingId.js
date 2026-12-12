
const mongoose = require("mongoose");

const validateBookingId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid booking ID",
    });
  }

  next();
};

module.exports = validateBookingId;
