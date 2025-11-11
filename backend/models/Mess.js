import mongoose from "../config/db.js";

const messSchema = new mongoose.Schema(
  {
    messName: {
      type: String,
      required: [true, "Mess name is required."],
      trim: true,
    },
    addresses: {
      type: String,
      trim: true,
      required: [true, "Mess address is required."],
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: true,
    },
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hostel",
      required: false, // Can be unallocated
    },
    capacity: {
      type: Number,
      required: [true, "Mess capacity is required."],
      min: [1, "Capacity must be at least 1."],
    },
    monthlyFee: {
      type: Number,
      required: [true, "Monthly fee is required."],
      min: [0, "Monthly fee cannot be negative."],
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
    deleted: {
      type: Boolean,
      default: false
    },
  },
  { timestamps: true }
);

export default mongoose.model("Mess", messSchema);
