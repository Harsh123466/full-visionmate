import mongoose from "mongoose";

const availabilitySchema = new mongoose.Schema({
    day: {
        type: String,
        required: true,
    },
    startTime: {
        type: String,
        required: true,
    },
    endTime: {
        type: String,
        required: true,
    }
})

const userSchema = new mongoose.Schema({
    name : {
        type:String,
        required : true,
    },
    email : {
        type:String,
        required : true,
        unique : true,
    },
    password : {
        type:String,
        required: true,
    },
    role : {
        type:String,
        enum : ["student" , "volunteer" , "admin"],
        required : true,
    },
    location : {
        type:String,
    },
    subjects : [String],
    verified : {
        type: Boolean,
        default : false,
    },
    rating : {
        type : Number , 
        default : 0,
    },
    profilePicType: {
        type: String,
    },
    profilepic: {
        type: String,
    },

    // Volunteer Specific Fields
    availability: [availabilitySchema],
    skills : [String],
    documents : [String],

    idProofUrl: {
       type : String,
    },
    
    idProofFilename: { type: String },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

} , {timestamps : true});

export default mongoose.model("User" , userSchema );