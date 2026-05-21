import mongoose from 'mongoose';

const issuedBookSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  fine: { type: Number, default: 0 }, // ₹5 per day after dueDate
  finePaid: { type: Boolean, default: false },
  status: { type: String, enum: ['Issued', 'Returned', 'Overdue'], default: 'Issued' }
}, { timestamps: true });

export default mongoose.model('IssuedBook', issuedBookSchema);
