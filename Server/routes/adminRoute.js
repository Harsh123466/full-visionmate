import express from 'express'
import User from '../models/User.js'
import jwtAuthMiddleware from "../middleware/authMiddleware.js";
const router = express.Router();

const requireRole = (role) => (req,res,next) => {
    if(req.user.role !== role){
       return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

/*************** for fetch unverified volunteers **************/
router.get('/unverified-volunteers', jwtAuthMiddleware, requireRole('admin'), async (req, res) => {
    try{
        const unVerfiedVolunteer = await User.find(
            {role: 'volunteer', verified: false}
        );
        res.status(200).json(unVerfiedVolunteer);
    }
    catch(err){
        console.error("error",err);
        res.status(500).json({message: err.message});
    }
});

/*************** for verifying volunteer **************/
router.get('/verify-volunteer/:id', jwtAuthMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user || user.role !== 'volunteer') return res.status(404).json({ error: 'Volunteer not found' });
        res.json(user);

    } catch (error) {
        console.error("error", error);
        res.status(500).json({ message: error.message });
    }
})


router.post('/verify-volunteer/:id/approve', jwtAuthMiddleware, requireRole('admin'), async (req,res) => {
    try {
        const user = await User.findById(req.params.id);
        if(!user || user.role !== 'volunteer' || user.verified===true) {
            return res.status(404).json({ error: 'Volunteer not found or verified' });
        }
        user.verified = true;
        user.save();
        res.status(200).json({msg:"User Verified"});
    } catch (error) {
        console.error("error", error);
        res.status(500).json({ message: error.message });
    }
})

/*************** for fetch verified volunteers **************/
router.get('/verified-volunteer', async (req,res) => {
    try {
        const users = await User.find({role: 'volunteer', verified: true});
        console.log(users);
        res.status(200).json({users});
    } catch (error) {
        res.status(502).json({error});
    }
})

export default router;