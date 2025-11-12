import mongoose from "../config/db.js";

const studentSchema = new mongoose.Schema(
  {
    rscNumber: {
      type: String,
      unique: true,
      trim: true,
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: [true, "Student must be linked to a Center."],
    },
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hostel",
      default: null,
    },
    mess: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mess",
      default: null,
    },
    studentName: {
      type: String,
      trim: true,
    },
    mobileNumber: {
      type: String,
      trim: true,
    },
    dob: {
      type: Date,
      required: true, // can make true if mandatory
    },
    additionalDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    aadharNumber: {
      type: String,
      trim: true,
    },
    addresses: [
      {
        addressType: {
          type: String,
          enum: ["HOME", "LOCAL", "PERMENANT"],
          required: true,
          trim: true,
        },
        addressLine: {
          type: String,
          trim: true,
          required: true,
        },
      },
    ],
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    prn: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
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

export default mongoose.model('Student',studentSchema);