import mongoose from 'mongoose';

const feePaymentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  amountPaid: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentMode: { type: String, enum: ['Cash', 'Online', 'Card', 'UPI'] },
  transactionId: { type: String },
  
  // What they paid for
  monthsPaid: { type: Number, default: 1 },
  validityExtendedTo: { type: Date, required: true },
  remarks: { type: String }
}, { timestamps: true });

export default mongoose.model('FeePayment', feePaymentSchema);
