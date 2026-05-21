import mongoose from 'mongoose';

const messRegistrationSchema = new mongoose.Schema({
  studentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  prn:        { type: String, required: true },
  centerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  messType:   { type: String, enum: ['Veg', 'Non-Veg'], required: true },
  joinDate:   { type: Date, required: true, default: Date.now },
  startDate:  { type: Date, required: true },
  endDate:    { type: Date },
  monthlyFee: { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
  remarks:    { type: String },
}, { timestamps: true });

export default mongoose.model('MessRegistration', messRegistrationSchema);
