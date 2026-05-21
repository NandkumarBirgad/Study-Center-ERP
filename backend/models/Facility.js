import mongoose from 'mongoose';

const facilitySchema = new mongoose.Schema({
  name: { type: String, required: true }, // Hostel, Mess, Library
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' },
  monthlyFee: { type: Number, required: true },
  capacity: { type: Number },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Facility', facilitySchema);
