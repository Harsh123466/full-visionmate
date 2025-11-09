import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import connectDB from "./config/db.js";
import cors from "cors";
import authroute from "./routes/authRoute.js";
import volunteerRoute from "./routes/volunteerRoute.js";
import adminRoute from "./routes/adminRoute.js"
import auth from "./middleware/authMiddleware.js"
import studentRoute from "./routes/studentRoute.js"

dotenv.config();
connectDB();


const app = express();
app.use(express.json());
app.use(cors());


// app.use(cors({
//   origin: [
//     'http://localhost:8080',
//     'https://f3356a47-01aa-4908-8a97-d3bd8fd0b1db.lovableproject.com'
//   ],
//   credentials: true
// }));


app.use("/authRoute" ,authroute );
app.use("/volunteerRoute" ,volunteerRoute);
app.use("/adminRoute", adminRoute);
app.use("/studentRoute",studentRoute)


app.get("/" , (req,res) => {
  res.send(" checking route")
})


app.listen(8080 , (req,res) => {
  console.log("app is listening on port 8080");
});