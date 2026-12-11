const express = require("express");
const router = express.Router();

const { register } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");
const { registrationSchema } = require("../validators/authValidator");

// Registration endpoint
router.post(
    "/register",
    validateRequest(registrationSchema),
    register
);

module.exports = router;