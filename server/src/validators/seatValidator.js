const Joi = require("joi");

const addSeatsSchema = Joi.object({
  seats: Joi.number().integer().min(1).required().messages({
    "number.base": "Seats must be a number",
    "number.integer": "Seats must be an integer",
    "number.min": "Seats must be at least 1",
    "any.required": "Seats are required",
  }),
}).unknown(false);

module.exports = {
  addSeatsSchema,
};