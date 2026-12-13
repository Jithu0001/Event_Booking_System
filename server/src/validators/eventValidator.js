
const Joi = require("joi");

// Schema for creating an event
const eventCreationValidationSchema = Joi.object({
  title: Joi.string().trim().min(1).required(),

  description: Joi.string().trim().min(1).required(),

  eventCode: Joi.string().trim().uppercase().min(1).required(),

  date: Joi.date().required(),

  venue: Joi.string().trim().min(1).required(),

  price: Joi.number().min(0).required(),

  totalSeats: Joi.number().integer().min(1).required(),

  availableSeats: Joi.number()
    .integer()
    .min(0)
    .max(Joi.ref("totalSeats"))
    .required()
    .messages({
      "number.max": "Available seats cannot exceed total seats.",
    }),
}).unknown(false);


// Schema for updating an event
const validateUpdateEventSchema = Joi.object({
  title: Joi.string().trim().min(1),

  description: Joi.string().trim().min(1),

  date: Joi.date(),

  venue: Joi.string().trim().min(1),

  price: Joi.number().min(0),

  totalSeats: Joi.number().integer().min(1),

  availableSeats: Joi.number()
    .integer()
    .min(0)
    .when("totalSeats", {
      is: Joi.exist(),
      then: Joi.number().max(Joi.ref("totalSeats")),
    })
    .messages({
      "number.max": "Available seats cannot exceed total seats.",
    }),
})
  .min(1)
  .unknown(false)
  .messages({
    "object.min": "At least one field must be provided for update.",
  });


// Validation helper functions
const validateCreateEvent = (data) => {
  return eventCreationValidationSchema.validate(data, {
    abortEarly: false,
  });
};

const validateUpdateEvent = (data) => {
  return validateUpdateEventSchema.validate(data, {
    abortEarly: false,
  });
};


module.exports = {
  eventCreationValidationSchema,
  validateUpdateEventSchema,
  validateCreateEvent,
  validateUpdateEvent,
};
