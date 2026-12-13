const Joi = require("joi");

const registrationSchema = Joi.object({
    name:Joi.string().trim().min(1).required(),
    email:Joi.string().trim().email().lowercase().required(),
    password:Joi.string().min(8).required()
}).unknown(false);

const loginSchema = Joi.object({
    email:Joi.string().trim().email().lowercase().required(),
    password:Joi.string().required()
}).unknown(false);


const validateRegistration = (data) =>{
    return registrationSchema.validate(data, {
        abortEarly:false
    })
};
const validateLogin = (data) =>{
    return loginSchema.validate(data, {
        abortEarly:false
    })
};

module.exports = {
    validateRegistration,
    registrationSchema,
    validateLogin,
    loginSchema
}