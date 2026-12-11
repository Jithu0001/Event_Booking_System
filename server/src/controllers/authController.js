const { registerUser } = require("../services/authService");

const register = async (req, res, next) => {
  // Your registration controller logic goes here
  try {
    const result = await registerUser(req.body);
   
    return res
      .status(201)
      .json({
        status: "success",
        message: "User registered successfully",
        data: { user: result },
      });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
};
