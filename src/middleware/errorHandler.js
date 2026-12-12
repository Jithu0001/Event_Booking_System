
const errorHandler = (error, req, res, next) => {
  let statusCode = 500;
  let message = "Internal server error";

  if (error.message === "Invalid email or password") {
    statusCode = 401;
    message = error.message;
  } 
  else if (
    error.message === "Event doesn't exist!" ||
    error.message === "Event doesn't exist" ||
    error.message === "Event not found"
  ) {
    statusCode = 404;
    message = error.message;
  } 
  else if (error.message === "Event already exists") {
    statusCode = 409;
    message = error.message;
  } 
  else if (
    error.message === "Available seats cannot exceed total seats."
  ) {
    statusCode = 400;
    message = error.message;
  } 
  else if (error.name === "ValidationError" ||
           error.name === "CastError") {
    statusCode = 400;
    message = error.message;
  } 
  else if (error.code === 11000) {
    statusCode = 409;
    message = "Duplicate value already exists";
  }

  return res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;
