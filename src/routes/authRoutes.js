const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");
const { registrationSchema, loginSchema } = require("../validators/authValidator");
const authenticate = require("../middleware/authenticate")
// Registration endpoint
router.post(
    "/register",
    validateRequest(registrationSchema),
    register
);
router.post(
    "/login",
    validateRequest(loginSchema),
    login
);

module.exports = router;