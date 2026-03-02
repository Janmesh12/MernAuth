import mongoose from "mongoose";
import userModel from "./models/userModel.js";
import dotenv from "dotenv";
dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await userModel.findOne({ email: "janmesh.vervali@gmail.com" });
  console.log("User Data:", user);
  process.exit(0);
});
