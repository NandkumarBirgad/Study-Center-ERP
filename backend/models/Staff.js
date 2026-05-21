import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String },
  role: { type: String, enum: ['SuperAdmin', 'CenterAdmin', 'Accountant', 'Warden'], required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' }, // Null if SuperAdmin
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Staff', staffSchema);
