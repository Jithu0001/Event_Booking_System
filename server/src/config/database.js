const mongoose = require("mongoose");

const connectDatabase = async ()=>{
    let mongoUri = process.env.MONGODB_URI;

    if(!mongoUri){
        throw new Error("MONGODB_URI is not defined")
    }
    await mongoose.connect(mongoUri);
    console.log("MongoDb connected successfully!")
}

module.exports = connectDatabase;