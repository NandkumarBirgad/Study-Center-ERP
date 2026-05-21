import mongoose from 'mongoose';

const hostelFeesSchema = new mongoose.Schema({
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  forMonth:    { type: String, required: true },   // "2025-05"
  amountPaid:  { type: Number, required: true },
  fine:        { type: Number, default: 0 },
  paymentMode: { type: String, enum: ['Cash', 'UPI', 'Online', 'Card'], default: 'Cash' },
  isAdvance:   { type: Boolean, default: false },
  receiptNo:   { type: String, unique: true },
  paymentDate: { type: Date, default: Date.now },
  remarks:     { type: String },
}, { timestamps: true });

export default mongoose.model('HostelFees', hostelFeesSchema);
