import express from "express";
import multer from "multer";
import dotenv from 'dotenv'
import User from "../models/User.js";
import jwtAuthMiddleware from "../middleware/authMiddleware.js";
import Request from "../models/Request.js";
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary'

// Controllers
import { getVolunteer ,getProfile ,updateAvailability ,uploadProfilePic ,uploadDoc} from "../controllers/volunteerContollers.js";

dotenv.config();

const router = express.Router();

// Multer setup for Profile Picture uploads
const storage = multer.memoryStorage();
const upload = multer({storage});

//For idproof cloudinary
import {storage as cloudinayStorage} from "../cloudconfig.js";
const uploadproof = multer({storage : cloudinayStorage});

const requireRole = (...roles) => (req,res,next) => {
    if(!roles.includes(req.user.role)){
       return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

/******          Get all volunteers - accessible by students and admins only        ******/
router.get('/', jwtAuthMiddleware, requireRole('student', 'admin'), getVolunteer);

/******          Get About( Profile ) of the volunteer - accessible by Volunteer,admin,student        ******/
router.get('/profile', jwtAuthMiddleware, requireRole('volunteer','admin','student'),getProfile);

/******          Allow to add Available time slot for booking        ******/
router.post('/availability', jwtAuthMiddleware, requireRole('volunteer'), updateAvailability)

/******        Update Profile Picture           ******/
router.post('/upload', jwtAuthMiddleware, requireRole('volunteer'), upload.single("profilepic") ,uploadProfilePic)



//Verify volunteer (ID proof upload to Cloudinary)
router.post("/verify/upload" ,jwtAuthMiddleware , uploadproof.single("idproof") , async(req,res) => {
    try {
        const user = await User.findById(req.user.id);
      if(!user) res.status(404).json({message : "User not found"});
      user.idProofUrl = req.file.path;
      user.idProofFilename = req.file.filename;
      user.verificationStatus = "pending";

      await user.save();
       res.status(201).json({
        message: "ID proof uploaded successfully",
        url: req.file.path,
      });
    } catch (error) {
        res.status(500),json({message : "Upload failed" , error : error.message });
    }
    
}) 

//view all asigned request;
router.get("/request" ,jwtAuthMiddleware , requireRole('volunteer') , async(req , res) => {
    try {
    const requests = await Request.find({ volunteerId: req.user.id });
    res.status(200).json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
})


//View all open (unaccepted) requests
router.get("/request/pending" ,jwtAuthMiddleware , requireRole('volunteer') , async(req,res) => {
    try {
    const requests = await Request.find({status  : "pending"});
    res.status(200).json({requests});
    } catch (error) {
           res.status(500).json({message : error.message});
    }
});

//accept request
router.post("/request/accept/:id" , jwtAuthMiddleware , requireRole('volunteer') , async(req,res) => {
    try {
    const request = await Request.findById(req.params.id);
    if(!request) res.status(404).json({message : "Request not found"});
    if(req.status !== "pending") res.status(404).json({message : "Request already exist"});

    request.status = accepted;
    req.volunteer = req.user.id;
     res.status(201).json({message : "Request accepted successfullly"});
    } catch (error) {
         res.status(500).json({ message: err.message });
    }
   
})
export default router;
   
