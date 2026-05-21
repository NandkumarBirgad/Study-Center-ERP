import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['FeeExpiry', 'NewAdmission', 'HostelAlert', 'LibraryFine', 'General'], default: 'General' },
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
