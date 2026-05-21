import mongoose from 'mongoose';

const meritStudentSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  marks: { type: Number, required: true },
  rank: { type: Number, required: true },
  scholarshipStatus: { type: String, enum: ['Scholarship', 'Regular'], default: 'Scholarship' },
  course: { type: String },
  center: { type: String },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' },
  eligibleFacilities: [{ type: String }], // e.g., ['hostel', 'mess', 'library']
  isConverted: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('MeritStudent', meritStudentSchema);
