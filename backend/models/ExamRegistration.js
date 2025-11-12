import mongoose from "../config/db.js";

const examRegistrationSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: [true, "Exam reference is required"],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student reference is required"],
    },
    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: [true, "Center reference is required"],
    },
    status: {
      type: String,
      enum: ["REGISTERED", "CANCELLED"],
      default: "REGISTERED",
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
    cancelledAt: Date,
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

examRegistrationSchema.index({ exam: 1, student: 1 }, { unique: true });

export default mongoose.model("ExamRegistration", examRegistrationSchema);

