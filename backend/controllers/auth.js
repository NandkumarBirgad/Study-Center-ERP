import User from "../models/User.js";
import Student from "../models/Student.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "7d";

// Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user and include password field
    const user = await User.findOne({ email })
      .select("+password")
      .populate("center", "centerName city state");

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
        type: "admin",
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      message: "Login successful",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Student Login
export const studentLogin = async (req, res) => {
  try {
    const { rscNumber, dateOfBirth } = req.body;

    // Validate input
    if (!rscNumber || !dateOfBirth) {
      return res
        .status(400)
        .json({ error: "RSC number and date of birth are required" });
    }

    // Find student
    const student = await Student.findOne({ rscNumber }).populate(
      "center",
      "centerName city state"
    );

    if (!student) {
      return res
        .status(401)
        .json({ error: "Invalid RSC number or date of birth" });
    }

    // Compare DOB in strict dd-mm-yyyy format
    // Compare DOB in strict dd-mm-yyyy format
    const normalizeDOB = (dob) => {
      if (!dob) return null;

      // If dob is a Date object, convert directly
      if (dob instanceof Date) {
        const day = String(dob.getDate()).padStart(2, "0");
        const month = String(dob.getMonth() + 1).padStart(2, "0");
        const year = dob.getFullYear();
        return `${day}-${month}-${year}`;
      }

      // If it's not a string, try parsing it
      if (typeof dob !== "string") {
        const d = new Date(dob);
        if (isNaN(d)) return null;
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();
        return `${day}-${month}-${year}`;
      }

      // If already a string, normalize
      const trimmed = dob.trim();
      if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) return trimmed;

      const d = new Date(trimmed);
      if (isNaN(d)) return null;
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    };

    // FIX: handle dob stored in either root or nested structure
    const storedDOB = normalizeDOB(
      student.dob || student.additionalDetails?.dateOfBirth
    );
    const inputDOB = normalizeDOB(dateOfBirth);

    if (!storedDOB || !inputDOB || storedDOB !== inputDOB) {
      console.log("❌ DOB mismatch → stored:", storedDOB, "| input:", inputDOB);
      return res
        .status(401)
        .json({ error: "Invalid RSC number or date of birth" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: student._id,
        rscNumber: student.rscNumber,
        type: "student",
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      student: {
        _id: student._id,
        rscNumber: student.rscNumber,
        studentName: student.studentName,
        center: student.center,
        mobileNumber: student.mobileNumber,
      },
    });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Verify Token (for both admin and student)
export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.type === "admin") {
      const user = await User.findById(decoded.id).populate(
        "center",
        "centerName city state"
      );
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      return res.status(200).json({
        type: "admin",
        user: {
          _id: user._id,
          email: user.email,
          role: user.role,
          center: user.center,
        },
      });
    } else if (decoded.type === "student") {
      const student = await Student.findById(decoded.id).populate(
        "center",
        "centerName city state"
      );
      if (!student) {
        return res.status(401).json({ error: "Student not found" });
      }

      return res.status(200).json({
        type: "student",
        student: {
          _id: student._id,
          rscNumber: student.rscNumber,
          studentName: student.studentName,
          center: student.center,
          mobileNumber: student.mobileNumber,
        },
      });
    }

    return res.status(401).json({ error: "Invalid token type" });
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    console.error("Token verification error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Change Password (Admin)
export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id; // From auth middleware

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ error: "Current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "New password must be at least 6 characters" });
    }

    const user = await User.findById(userId).select("+password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    // Hash and save new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Logout (client-side token removal, but can track on server)
export const logout = async (req, res) => {
  try {
    // In a production app, you might want to blacklist the token
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};
