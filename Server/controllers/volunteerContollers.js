import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary'
import User from "../models/User.js";
import jwtAuthMiddleware from "../middleware/authMiddleware.js";

const storage = multer.memoryStorage();
const upload = multer({storage});

export const getVolunteer =  async (req, res) => {
    try {
        const userData = await User.find({role: "volunteer"});
        console.log('Volunteer Route accessed');

        res.json({volunteers: userData});
    } catch (error) {
        res.status(500).json({ message: "Error fetching user data" });
    }
}

export const getProfile = async (req,res) => {
    const volunteerId = req.user.id;
    console.log(`Fetching profile for volunteer with ID: ${volunteerId}`);

    const user = await User.findById(volunteerId);
    
    res.status(200).json(user);
}

export const updateAvailability = async (req, res) => {
    const volunteerId = req.user.id;
    const {day, startTime, endTime} = req.body;
    
    console.log(`Updating availability for volunteer ${volunteerId}: ${day} from ${startTime} to ${endTime}`);
    // Here you would typically update the volunteer's availability in the database
    const user = await User.findById(volunteerId);
    if(!user ){
        return res.status(404).json({message: 'Volunteer not found'});
    }
    user.availability.push({day, startTime, endTime});
    await user.save();
    res.status(200).json({message: 'Availability updated successfully'});
}

export const uploadProfilePic = async(req,res) => {
    try {
        const {skills} = req.body;
        const user = await User.findById(req.user.id);

        if(!user) {
            return res.status(404).json({message: "User not found"});
        }

        const base64Image = req.file ? req.file.buffer.toString("base64"): user.profilepic;
        const mimeType = req.file ? req.file.mimetype : user.profilePicType;

        // console.log(mimeType);
        user.profilepic = base64Image;
        user.profilePicType = mimeType;
        //Skills might need to be update 
        user.skills = skills;
        await user.save();
        res.status(200).json({message:"Profile Updated",user});
    } catch (error) {
        res.status(500).json({message: error.message});
    }
}

export const uploadDoc = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({error : "User not found"});
        }

        const uploadedURLs = [];
        for(const file of req.files){
          const x = await cloudinary.uploader.upload(file.path);
          fs.unlink(file.path,
           (err => {
            if (err) console.log(err);
            else {
              console.log("\nDeleted file");
            }
           }));
           uploadedURLs.push(x.secure_url);
        }
        user.documents = [...uploadedURLs];
        await user.save();
        res.status(200).json({ message: 'Documents uploaded', documents: uploadedURLs });
        
    } catch (error) {
        return res.status(500).json({error : "Internal Server Error"});
    }
}