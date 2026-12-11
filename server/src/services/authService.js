const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken")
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

const loginUser = async (userData)=>{
    const {email, password} = userData;

    const user = await User.findOne({email});
    if(!user){
        throw Error("Invalid email or password");
    }
    const ok = await bcrypt.compare(password, user.password);
    if(!ok){
        throw Error("Invalid email or password");
    }
    const token = generateToken(userData);
    const userObject = user.toObject();
    delete userObject.password;
    return {
       user: userObject,
       token
    }
}
module.exports= {
    registerUser,
    loginUser
}