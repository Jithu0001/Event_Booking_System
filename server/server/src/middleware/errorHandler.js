
const errorHandler = (error, req, res, next) => {
  let statusCode = 500;
  let message = "Internal server error";

  if (error.message === "Invalid email or password") {
    statusCode = 401;
    message = error.message;
  }

  return res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;
