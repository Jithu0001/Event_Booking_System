const errorHandler = (error, req, res, next) => {
  console.error("API ERROR:", error);

  let statusCode = 500;
  let message = "Internal server error";

  if (error.message === "Invalid email or password") {
    statusCode = 401;
    message = error.message;
  } else if (
    error.message === "Event doesn't exist!" ||
    error.message === "Event doesn't exist"
  ) {
    statusCode = 404;
    message = error.message;
  } else if (
    error.message === "Not enough seats available" ||
    error.message === "Cannot book tickets for past events"
  ) {
    statusCode = 400;
    message = error.message;
  } else if (
    error.message === "Booking doesn't exist!" ||
    error.message === "Booking doesn't exist"
  ) {
    statusCode = 404;
    message = error.message;
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "Resource already exists";
  } else if (
  error.message === "Event already exists" ||
  error.code === 11000
) {
  statusCode = 409;
  message = "Event already exists";
}
  else if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    statusCode = 400;
    message = error.message;
  }

  return res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;