import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  applicationId: { type: String, required: true, unique: true },
  prn: { type: String, unique: true, sparse: true }, // Auto-generated: PRN-YYYY-XXXXXX
  fullName: { type: String, required: true },
  mobile: { type: String, required: true },
  parentMobile: { type: String },
  address: { type: String },
  aadhaar: { type: String },
  course: { type: String },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  
  // Additional details from paper form
  dob: { type: Date },
  percentage: { type: String },
  localAddress: { type: String },
  hobbies: { type: String },
  qualifyExams: [{ type: String }],
  targetedPost: { type: String },
  aimOfLife: { type: String },
  
  // Scholarship & Validity
  scholarshipStatus: { type: String, enum: ['Scholarship', 'Regular'], default: 'Regular' },
  rfidCardNo: { type: String, unique: true, sparse: true },
  validityStart: { type: Date },
  validityEnd: { type: Date },
  isActive: { type: Boolean, default: true },

  // Selected Facilities
  facilities: {
    hostel: { type: Boolean, default: false },
    mess: { type: Boolean, default: false },
    library: { type: Boolean, default: false },
    studyHall: { type: Boolean, default: false },
    transport: { type: Boolean, default: false }
  }
}, { timestamps: true });

export default mongoose.model('Student', studentSchema);
