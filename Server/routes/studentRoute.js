import express from "express";
import jwtAuthMiddleware from "../middleware/authMiddleware.js";
import Request from "../models/Request.js";
import User from "../models/User.js";
// import { option } from "framer-motion/client";

const router = express.Router();

const requireRole = (...roles) => (req,res,next) => {
    if(!roles.includes(req.user.role)){
        res.status(501).json({error :"forbidden"});
    }
}

//get all volunteers
router.get("/volunteers" , jwtAuthMiddleware , requireRole('student') , async(req,res,next) => {
    try {
        const {subject , location} = req.query;
        const filter = {role : "volunteer" , verfied : true};  
        if(subject) filter.subjects = {$in: [subject]};
        if(location) filter.location = {$regex : location , $options :"i"};

    const Volunteers = await User.find(filter).select("-password");
    res.status(201).json({Volunteers});
    } catch (error) {
        res.status(401).json({message : error.message});
    }
});


//sends request to volunteer
router.post("/request" ,jwtAuthMiddleware , requireRole("student") , async(req,res,next) => {

    try {
        const {VolunteerId , subject , examDate , time ,location ,  message} = req.body;
        if(!VolunteerId) res.status(501).json({message : "VolunteerId is required"});

        const newRequest = new Request({
            Student : req.user.id,
            Volunteer : VolunteerId,
            subject,
            examDate,
            time,
            location,
            status:"pending",
            message
        });

        await newRequest.save();
        res.status(201).json({message : "Request send successfully" , request : newRequest});
    } catch (error) {
        res.status(201).json({message : error.message });
    }
    
});

//view pending and accepted requests
router.get("/allRequest" , jwtAuthMiddleware , requireRole('student') , async(req,res,next) => {

    try {
    const allRequest = await Request.find({Student : req.user.id})
    .populate("Volunteer" , "name email location rating")
    .sort({createdAt : -1})

    if(allRequest.length === 0) {
        return res.status(404).json({ message: "No requests found" });
      }
    res.status(201).json({allRequest});
    } catch (error) {
     res.status(404).json({message : error.message});
    }
})


//Cancel request if needed
router.post("/Request/:id" , jwtAuthMiddleware , requireRole('student') , async(req,res,next) => {
    try {
        const request = await Request.findById(req.params.id);
        if(!request) res.status(500).json({message : "Request not found"});

        if(request.status == "accepted"){
            res.status(500).json({message : "Cannot cancel accepted request"});
        }
        await request.deleteOne();
        res.status(201).json({message : "Request Deleted Successfully"});
    } catch (error) {
        res.status(501).json({message : error.message});
    }
});


//view profile
router.get("/profile" , jwtAuthMiddleware , requireRole("student") , async(req,res ,next) => {
    try {
        const profile = await User.findById(req.user.id).select("-password");

        if(!profile) res.status(501).json({message  : "Profile not found"});

        res.status(201).json({profile})
    } catch (error) {
        res.status(501).json({message : error.message});
    }
})


//update profile
router.put("/updateprofile" ,jwtAuthMiddleware , requireRole("student") , async(req,res ,next) => {
    try {
        const {name , location , subject} = req.body;
    const updateprofile = await User.findByIdAndUpdate(req.user.id, {
        name : name,
        email:email,
        location:location,
    }, {new : true});
    res.status(201).json({message : "Profile updated"});

    } catch (error) {
        res.status(501).json({message : error.message});
    }
});


export default router;