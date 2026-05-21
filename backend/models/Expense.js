import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  category: { type: String, enum: ['Electricity', 'Salary', 'Maintenance', 'Mess', 'Other'], required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  description: { type: String },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' }
}, { timestamps: true });

export default mongoose.model('Expense', expenseSchema);
