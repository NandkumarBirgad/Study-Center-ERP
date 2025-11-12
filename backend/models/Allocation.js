import mongoose from "../config/db.js";

const allocationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student reference is required"],
      unique: true, // One allocation per student
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: [true, "Exam reference is required"],
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: [true, "Center reference is required"],
    },
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hostel",
    },
    mess: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mess",
    },
    roomNumber: {
      type: String,
      trim: true,
    },
    allocationType: {
      type: String,
      enum: ["AUTOMATED", "MANUAL"],
      default: "AUTOMATED",
    },
    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
    },
    status: {
      type: String,
      enum: ["PENDING", "ALLOCATED", "CONFIRMED", "CANCELLED"],
      default: "PENDING",
    },
    remarks: {
      type: String,
      trim: true,
    },
    deleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Allocation", allocationSchema);

