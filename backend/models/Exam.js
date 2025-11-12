import mongoose from "../config/db.js";

const examSchema = new mongoose.Schema(
  {
    examName: {
      type: String,
      required: [true, "Exam name is required"],
      trim: true,
    },
    examDate: {
      type: Date,
      required: [true, "Exam date is required"],
    },
    examType: {
      type: String,
      enum: ["ENTRANCE", "SEMESTER", "FINAL", "OTHER"],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["DRAFT", "ACTIVE", "COMPLETED", "CANCELLED"],
      default: "DRAFT",
    },
    centers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Center",
      },
    ],
    deleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Exam", examSchema);

