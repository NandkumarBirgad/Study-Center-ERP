import mongoose from "../config/db.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\d{10}$/, "Phone number must be 10 digits"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // Exclude from queries unless explicitly requested
    },
    role: {
      type: String,
      required: true,
      enum: ["ADMIN", "ACCOUNTANT", "STAFF", "CENTER_ADMIN", "DONOR"],
      default: "STAFF",
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
    },
    deleted: {
      type: Boolean,
      default: false
    },
  },
  {
    timestamps: true, 
  }
);

export default mongoose.model("Users", userSchema);
