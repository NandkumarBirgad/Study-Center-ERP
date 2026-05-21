import mongoose from 'mongoose';

const scholarshipSchema = new mongoose.Schema({
  applicationId: { type: String, required: true, unique: true }, // The roll number or application ID from the offline exam
  studentName: { type: String, required: true }, // Name of the student
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }, // Linked after admission
  examName: { type: String, required: true },
  marksObtained: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  rank: { type: Number },
  
  // Logic for what the scholarship actually gives
  discountPercentage: { type: Number, default: 0 }, // For hostel fees
  messFree: { type: Boolean, default: false },
  libraryFree: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Scholarship', scholarshipSchema);
