import mongoose from 'mongoose';

const centerSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g., Aurangabad, Latur
  address: { type: String },
  contactNumber: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Center', centerSchema);
