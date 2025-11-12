import User from "../models/User.js";
import Student from "../models/Student.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import crypto from "crypto";
import { sendPasswordResetEmail } from "../utils/emailService.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "7d";

// Admin Login
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, "Email and password are required", 400);
  }

  const user = await User.findOne({ email, deleted: false })
    .select("+password")
    .populate("center", "centerName city state");

  if (!user) {
    return sendError(res, "Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return sendError(res, "Invalid email or password", 401);
  }

  const centerId =
    user.center && typeof user.center === "object"
      ? user.center._id?.toString()
      : user.center
      ? user.center.toString()
      : null;

  const tokenPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    type: "admin",
  };

  if (centerId) {
    tokenPayload.centerId = centerId;
  }

  const token = jwt.sign(tokenPayload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  const userResponse = user.toObject();
  delete userResponse.password;

  console.log(userResponse)
  return sendSuccess(res, "Login successful", {
    token,
    user: userResponse,
  });
});

// Student Login
export const studentLogin = asyncHandler(async (req, res) => {
  const { rscNumber, dateOfBirth } = req.body;

  if (!rscNumber || !dateOfBirth) {
    return sendError(res, "RSC number and date of birth are required", 400);
  }

  const student = await Student.findOne({ rscNumber, deleted: false })
    .populate("center", "centerName city state")
    .populate("hostel", "name type address")
    .populate("mess", "messName addresses status");

  if (!student) {
    return sendError(res, "Invalid RSC number or date of birth", 401);
  }

  const normalizeDOB = (dob) => {
    if (!dob) return null;
    if (dob instanceof Date) {
      const day = String(dob.getDate()).padStart(2, "0");
      const month = String(dob.getMonth() + 1).padStart(2, "0");
      const year = dob.getFullYear();
      return `${day}-${month}-${year}`;
    }
    if (typeof dob !== "string") {
      const d = new Date(dob);
      if (isNaN(d)) return null;
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    }
    const trimmed = dob.trim();
    if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) return trimmed;
    const d = new Date(trimmed);
    if (isNaN(d)) return null;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const storedDOB = normalizeDOB(student.dob || student.additionalDetails?.dateOfBirth);
  const inputDOB = normalizeDOB(dateOfBirth);

  if (!storedDOB || !inputDOB || storedDOB !== inputDOB) {
    return sendError(res, "Invalid RSC number or date of birth", 401);
  }

  const token = jwt.sign(
    {
      id: student._id,
      rscNumber: student.rscNumber,
      type: "student",
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return sendSuccess(res, "Login successful", {
    token,
    student: {
      _id: student._id,
      rscNumber: student.rscNumber,
      studentName: student.studentName,
      center: student.center,
      mobileNumber: student.mobileNumber,
      prn: student.prn,
      hostel: student.hostel,
      mess: student.mess,
      dob: student.dob,
      addresses: student.addresses,
      additionalDetails: student.additionalDetails
    },
  });
});

// Verify Token
export const verifyToken = asyncHandler(async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return sendError(res, "No token provided", 401);
  }

  const decoded = jwt.verify(token, JWT_SECRET);

  if (decoded.type === "admin") {
    const user = await User.findById(decoded.id).populate("center", "centerName city state");
    if (!user || user.deleted) {
      return sendError(res, "User not found", 401);
    }

    return sendSuccess(res, "Token verified", {
      type: "admin",
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        center: user.center,
      },
    });
  } else if (decoded.type === "student") {
    const student = await Student.findById(decoded.id)
      .populate("center", "centerName city state")
      .populate("hostel", "name type address")
      .populate("mess", "messName addresses status");
    if (!student || student.deleted) {
      return sendError(res, "Student not found", 401);
    }

    return sendSuccess(res, "Token verified", {
      type: "student",
      student: {
        _id: student._id,
        rscNumber: student.rscNumber,
        studentName: student.studentName,
        center: student.center,
        mobileNumber: student.mobileNumber,
        prn: student.prn,
        hostel: student.hostel,
        mess: student.mess,
        dob: student.dob,
        addresses: student.addresses,
        additionalDetails: student.additionalDetails
      },
    });
  }

  return sendError(res, "Invalid token type", 401);
});

// Change Password (Admin)
export const changeAdminPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword || !newPassword) {
    return sendError(res, "Current and new passwords are required", 400);
  }

  if (newPassword.length < 6) {
    return sendError(res, "New password must be at least 6 characters", 400);
  }

  const user = await User.findById(userId).select("+password");
  if (!user) {
    return sendError(res, "User not found", 404);
  }

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    return sendError(res, "Current password is incorrect", 401);
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  return sendSuccess(res, "Password changed successfully");
});

// Password Reset Request
export const requestPasswordReset = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return sendError(res, "Email is required", 400);
  }

  const user = await User.findOne({ email, deleted: false });
  if (!user) {
    // Don't reveal if user exists for security
    return sendSuccess(res, "If the email exists, a reset link has been sent");
  }

  // Generate reset token (in production, store in DB with expiry)
  const resetToken = crypto.randomBytes(32).toString("hex");
  // In production: Save resetToken and expiry to user document

  // Send placeholder email notification
  await sendPasswordResetEmail(email, resetToken);

  return sendSuccess(res, "Password reset token generated", {
    message: "Reset instructions have been sent to the registered email (simulation).",
  });
});

// Password Reset
export const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken, newPassword } = req.body;

  if (!resetToken || !newPassword) {
    return sendError(res, "Reset token and new password are required", 400);
  }

  if (newPassword.length < 6) {
    return sendError(res, "Password must be at least 6 characters", 400);
  }

  // In production: Verify token from DB
  // For now, this is a placeholder
  return sendError(res, "Password reset functionality requires email integration", 501);
});

// Logout
export const logout = asyncHandler(async (req, res) => {
  // In production, you might want to blacklist the token
  return sendSuccess(res, "Logout successful");
});
