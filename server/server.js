import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";

import connectDB from "./config/mongodb.js";
const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = ["http://localhost:5173"];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("API working");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);

app.listen(port, async () => {
  await connectDB();
  console.log(`Server is running on port: ${port}`);
});
