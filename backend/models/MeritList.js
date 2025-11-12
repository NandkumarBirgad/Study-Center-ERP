import mongoose from "../config/db.js";

const meritListSchema = new mongoose.Schema(
  {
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
    topN: {
      type: Number,
      required: [true, "Top N count is required"],
      min: [1, "Top N must be at least 1"],
    },
    students: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Student",
        },
        rank: {
          type: Number,
          required: true,
        },
        marks: {
          type: Number,
          required: true,
        },
      },
    ],
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
    },
    deleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Ensure one merit list per exam per center
meritListSchema.index({ exam: 1, center: 1 }, { unique: true });

export default mongoose.model("MeritList", meritListSchema);

