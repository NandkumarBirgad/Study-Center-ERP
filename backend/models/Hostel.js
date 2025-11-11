import mongoose from "../config/db.js";

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hostel name is required (e.g., Boys Hostel A)"],
      trim: true,
    },

    center: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: [true, "Hostel must be linked to a Center."],
    },

    type: {
      type: String,
      enum: ["Boys", "Girls", "Other"],
      required: [true, "Hostel type is required."],
    },

    // 🏠 Address of the hostel
    address: {
      type: String,
      required: [true, "Hostel address is required."],
      trim: true,
      maxlength: [200, "Address cannot exceed 200 characters."],
    },

    // 🧍‍♂️ Total capacity (number of students the hostel can accommodate)
    capacity: {
      type: Number,
      required: [true, "Hostel capacity is required."],
      min: [1, "Capacity must be at least 1."],
    },

    // 📉 Current occupancy (number of students currently staying)
    occupancy: {
      type: Number,
      default: 0,
      min: [0, "Occupancy cannot be negative."],
      validate: {
        validator: function (v) {
          return v <= this.capacity;
        },
        message: "Occupancy cannot exceed capacity.",
      },
    },

    additionalDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    deleted: {
      type: Boolean,
      default: false
    },
  },
  { timestamps: true }
);

// Prevent duplicate hostel names per center
hostelSchema.index({ name: 1, center: 1 }, { unique: true });

export default mongoose.model("Hostel", hostelSchema);
