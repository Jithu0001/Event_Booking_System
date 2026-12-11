const { registerUser, loginUser } = require("../services/authService");

const register = async (req, res, next) => {
  // Your registration controller logic goes here
  try {
    const result = await registerUser(req.body);

    return res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: { user: result },
    });
  } catch (error) {
    next(error);
  }
};
const login = async (req, res, next) => {
  // Your registration controller logic goes here
  try {
    const result = await loginUser(req.body);

    return res.status(200).json({
      data: result,
      status: "success",
      message: "Login successful",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};
