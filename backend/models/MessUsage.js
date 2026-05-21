import mongoose from 'mongoose';

const messUsageSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  scanTime: { type: Date, default: Date.now },
  mealType: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner'] },
  accessGranted: { type: Boolean, default: true },
  reason: { type: String } // e.g., 'Validity Expired' if false
}, { timestamps: true });

export default mongoose.model('MessUsage', messUsageSchema);
