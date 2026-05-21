import mongoose from 'mongoose';

const centerExpenseSchema = new mongoose.Schema({
  centerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  type:        { type: String, enum: ['Income', 'Expense'], required: true },
  category:    { type: String, required: true },  // Salary, Utilities, Maintenance, Misc, etc.
  amount:      { type: Number, required: true },
  description: { type: String },
  date:        { type: Date, default: Date.now },
  paymentMode: { type: String, enum: ['Cash', 'UPI', 'Online', 'Card', 'Bank Transfer'], default: 'Cash' },
  receiptNo:   { type: String },
  addedBy:     { type: String },
}, { timestamps: true });

export default mongoose.model('CenterExpense', centerExpenseSchema);
