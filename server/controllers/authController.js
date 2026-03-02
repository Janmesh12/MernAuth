import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import otpModel from "../models/otpModel.js";
import activityLogModel from "../models/activityLogModel.js";
// Import your email sending utilities and templates (adjust paths as needed in your project)
import transporter from "../config/nodemailer.js";
import {
  emailVerifyTemplate,
  passwordResetTemplate,
} from "../utils/emailTemplates.js";

// --- REGISTER USER ---
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Details" });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Generate OTP for email verification upon registration
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await otpModel.create({
      email: user.email,
      otp: otp,
      type: "verify_email",
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    });

    await activityLogModel.create({ userId: user._id, action: "signup" });

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Welcome & Account Verification OTP",
      html: emailVerifyTemplate
        .replace("{{OTP}}", otp)
        .replace("{{email}}", user.email),
    };

    await transporter.sendMail(mailOptions);
    console.log("Welcome Email sent. Generated Registration OTP:", otp);

    // You can trigger the welcome email / OTP sending here
    return res
      .status(201)
      .json({ success: true, message: "User created successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- LOGIN USER ---
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    await activityLogModel.create({ userId: user._id, action: "login" });

    return res
      .status(200)
      .json({ success: true, message: "Logged in successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- LOGOUT USER ---
export const logout = async (req, res) => {
  try {
    if (req.body.userId) {
      await activityLogModel.create({
        userId: req.body.userId,
        action: "logout",
      });
    }
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });
    return res
      .status(200)
      .json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- SEND VERIFICATION OTP ---
export const sendVerifyOtp = async (req, res) => {
  try {
    const { userId } = req.body; // extracted from auth middleware
    const user = await userModel.findById(userId);

    if (user.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Account is already verified" });
    }

    await otpModel.deleteMany({ email: user.email, type: "verify_email" });
    const otp = String(Math.floor(100000 + Math.random() * 900000)); // 6-digit OTP
    await otpModel.create({
      email: user.email,
      otp: otp,
      type: "verify_email",
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    // Send Email logic via Nodemailer
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Account Verification OTP",
      html: emailVerifyTemplate
        .replace("{{OTP}}", otp)
        .replace("{{email}}", user.email),
    };
    await transporter.sendMail(mailOptions);
    console.log("Email sent! OTP:", otp);

    return res
      .status(200)
      .json({ success: true, message: "Verification OTP sent on email" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- VERIFY EMAIL ---
export const verifyEmail = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await userModel.findById(userId);

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    const otpRecord = await otpModel.findOne({
      email: user.email,
      otp: otp,
      type: "verify_email",
    });
    if (!otpRecord || otpRecord.expiresAt < Date.now()) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTP" });
    }

    user.isVerified = true;
    await user.save();
    await otpModel.deleteMany({ email: user.email, type: "verify_email" });

    return res
      .status(200)
      .json({ success: true, message: "Email verified successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- SEND RESET PASSWORD OTP ---
export const sendResetOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    await otpModel.deleteMany({ email: user.email, type: "reset_password" });
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await otpModel.create({
      email: user.email,
      otp: otp,
      type: "reset_password",
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    // Send Email via Nodemailer
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset OTP",
      html: passwordResetTemplate
        .replace("{{OTP}}", otp)
        .replace("{{email}}", user.email),
    };
    await transporter.sendMail(mailOptions);
    console.log("Password Reset Email sent. OTP:", otp);

    return res
      .status(200)
      .json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- RESET PASSWORD ---
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    const otpRecord = await otpModel.findOne({
      email: user.email,
      otp: otp,
      type: "reset_password",
    });
    if (!otpRecord || otpRecord.expiresAt < Date.now()) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    await otpModel.deleteMany({ email: user.email, type: "reset_password" });

    return res
      .status(200)
      .json({ success: true, message: "Password has been reset successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- CHECK IS AUTHENTICATED ---
export const isAuthenticated = async (req, res) => {
  try {
    return res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
