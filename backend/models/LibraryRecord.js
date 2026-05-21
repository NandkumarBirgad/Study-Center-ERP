import mongoose from 'mongoose';

const libraryRecordSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  bookName: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  fineAmount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('LibraryRecord', libraryRecordSchema);
