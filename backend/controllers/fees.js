import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import Notification from '../models/Notification.js';

// Get fee status for all students (pending/valid)
export const getFeeStatus = async (req, res, next) => {
  try {
    const { centerId, status } = req.query;
    const filter = { isActive: true };
    if (centerId) filter.centerId = centerId;

    const students = await Student.find(filter).populate('centerId', 'name');
    const today = new Date();

    const result = students.map(s => {
      const isExpired = s.validityEnd ? new Date(s.validityEnd) < today : true;
      const daysLeft = s.validityEnd ? Math.ceil((new Date(s.validityEnd) - today) / (1000 * 60 * 60 * 24)) : 0;
      return {
        _id: s._id,
        fullName: s.fullName,
        applicationId: s.applicationId,
        rfidCardNo: s.rfidCardNo,
        centerId: s.centerId,
        validityEnd: s.validityEnd,
        scholarshipStatus: s.scholarshipStatus,
        feeStatus: isExpired ? 'Expired' : daysLeft <= 7 ? 'Expiring Soon' : 'Active',
        daysLeft: daysLeft > 0 ? daysLeft : 0,
      };
    }).filter(s => {
      if (status === 'expired') return s.feeStatus === 'Expired';
      if (status === 'soon') return s.feeStatus === 'Expiring Soon';
      if (status === 'active') return s.feeStatus === 'Active';
      return true;
    });

    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

// Renew fee / extend validity by 1 month
export const renewFee = async (req, res, next) => {
  try {
    const { studentId, amountPaid, paymentMode, transactionRef } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    // Calculate new validity
    const base = student.validityEnd && new Date(student.validityEnd) > new Date() 
      ? new Date(student.validityEnd) 
      : new Date();
    
    base.setMonth(base.getMonth() + 1);
    student.validityEnd = base;
    await student.save();

    // Save payment record
    const payment = await FeePayment.create({
      studentId,
      centerId: student.centerId,
      amountPaid,
      monthsPaid: 1,
      paymentMode: paymentMode || 'Cash',
      transactionId: transactionRef || `TXN-${Date.now()}`,
    });

    res.json({
      success: true,
      message: `Fee renewed. Valid till ${base.toLocaleDateString()}`,
      data: { student, payment }
    });
  } catch (error) { next(error); }
};

// Get payment history for a student
export const getPaymentHistory = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const payments = await FeePayment.find({ studentId })
      .populate('centerId', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (error) { next(error); }
};

// Send expiry reminders (create notifications for expiring students)
export const sendExpiryReminders = async (req, res, next) => {
  try {
    const today = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

    const expiringSoon = await Student.find({
      isActive: true,
      validityEnd: { $gte: today, $lte: sevenDaysLater }
    });

    const notifications = await Promise.all(expiringSoon.map(s =>
      Notification.create({
        title: 'Fee Expiry Reminder',
        message: `Your monthly fee validity expires on ${new Date(s.validityEnd).toLocaleDateString()}. Please renew to continue access.`,
        type: 'FeeExpiry',
        centerId: s.centerId,
        studentId: s._id,
      })
    ));

    res.json({ success: true, message: `${notifications.length} reminders sent`, data: notifications });
  } catch (error) { next(error); }
};
