const User = require("../models/User");
const bcrypt = require("bcryptjs");

const registerUser = async (userData) =>{ 
    const {name, email, password} = userData;
    // find if user registered already
    const existingUser = await User.findOne({email});
    if(existingUser){
        throw Error("Email already registered");
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = await User.create({
        name,
        email,
        password:hashedPassword,
        role:"user"
    })
    // Return the user without password field after registration
    const userObject = newUser.toObject();
    delete userObject.password;
    return userObject;
};
module.exports= {
    registerUser
}