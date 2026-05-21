import mongoose from 'mongoose';

const hostelRoomSchema = new mongoose.Schema({
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  roomNumber: { type: String, required: true },
  roomType: { type: String, enum: ['Boys', 'Girls'], required: true },
  totalBeds: { type: Number, required: true },
  occupiedBeds: { type: Number, default: 0 },
  
  // Bed allocation
  allocations: [{
    bedNumber: { type: String },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }
  }]
}, { timestamps: true });

export default mongoose.model('HostelRoom', hostelRoomSchema);
