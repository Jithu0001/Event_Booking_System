const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },
    eventCode:{
        type:String,
        required:true,
        unique:true,
    },
    date:{
        type:Date,
        required:true,
    },
    venue:{
        type:String,
        required:true,
    },
    price:{
        type:Number,
        required:true,
        min:0
    },
    totalSeats:{
        type:Number,
        min:1,
        required:true
    },
    availableSeats:{
        type:Number,
        min:0,
        required:true,
        validate: {
            validator: function(value) {
                return value <= this.totalSeats;
            },
            message: 'Available seats ({VALUE}) cannot exceed total seats.'
        }
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
        
    }
}, {timestamps:true});

const Event = mongoose.model('User', EventSchema);
module.exports = Event;