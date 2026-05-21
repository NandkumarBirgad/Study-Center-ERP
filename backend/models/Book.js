import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, unique: true, sparse: true },
  category: { type: String, enum: ['Science', 'Arts', 'Commerce', 'Competitive', 'Reference', 'General'], default: 'General' },
  language: { type: String, default: 'Marathi' },
  totalCopies: { type: Number, required: true, default: 1 },
  availableCopies: { type: Number, required: true, default: 1 },
  shelfLocation: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Book', bookSchema);
