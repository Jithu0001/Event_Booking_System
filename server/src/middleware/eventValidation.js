
const mongoose = require("mongoose");

const validateEventId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid event ID",
    });
  }

  next();
};

module.exports = validateEventId;
