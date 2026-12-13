const errorHandler = (error, req, res, next) => {
  console.error("API ERROR:", error);

  let statusCode = 500;
  let message = "Internal server error";

  if (error.message === "Invalid email or password") {
    statusCode = 401;
  } else if (
    [
      "Event doesn't exist!",
      "Event doesn't exist",
      "Booking doesn't exist!",
      "Booking doesn't exist",
    ].includes(error.message)
  ) {
    statusCode = 404;
  } else if (
    error.message === "Event already exists" ||
    error.message === "Booking already cancelled" ||
    error.code === 11000 ||
    (
      typeof error.hasErrorLabel === "function" &&
      error.hasErrorLabel("TransientTransactionError")
    )
  ) {
    statusCode = 409;

    message =
      error.message === "Event already exists"
        ? error.message
        : error.message === "Booking already cancelled"
          ? error.message
          : "Request conflicted with another operation; please retry";
  } else if (
    [
      "Not enough seats available",
      "Cannot book tickets for past events",
      "Cannot cancel booking after event starts",
      "Booking cannot be cancelled",
      "Seat inventory cannot be restored safely",
      "Quantity must be at least 1",
      "Quantity must be an integer",
      "Seats must be at least 1",
      "Seats must be an integer",
    ].includes(error.message)
  ) {
    statusCode = 400;
  } else if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    statusCode = 400;
    message = error.message;
  }

  if (statusCode !== 500 && message === "Internal server error") {
    message = error.message;
  }

  return res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;