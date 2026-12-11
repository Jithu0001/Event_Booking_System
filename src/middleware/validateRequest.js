
const validateRequest = (schema) => {
    return (req, res, next) => {
        const validation = schema.validate(req.body, {
            abortEarly: false
        });

        if (validation.error) {
            return res.status(400).json({
                status: "error",
                message: "Invalid input details",
                errors: validation.error.details.map(
                    (detail) => detail.message
                )
            });
        }

        req.body = validation.value;

        next();
    };
};

module.exports = validateRequest;
