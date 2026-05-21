import mongoose from 'mongoose';

const accessLogSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  facilityType: { type: String, enum: ['Mess', 'Library', 'Hostel'], required: true },
  status: { type: String, enum: ['Granted', 'Denied'], required: true },
  reason: { type: String }, // e.g., 'Validity Expired', 'Facility Not Opted'
}, { timestamps: true });

export default mongoose.model('AccessLog', accessLogSchema);
