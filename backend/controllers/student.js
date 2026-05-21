import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import HostelRoom from '../models/HostelRoom.js';
import MessUsage from '../models/MessUsage.js';

export const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().populate('centerId');
    res.status(200).json({ success: true, data: { students } });
  } catch (error) { next(error); }
};

export const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('centerId');
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
    res.status(200).json({ success: true, data: student });
  } catch (error) { next(error); }
};

export const getStudentDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id).populate('centerId');
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    // Fee Payments
    const feePayments = await FeePayment.find({ studentId: id }).populate('centerId').sort({ createdAt: -1 });
    const transactions = feePayments.map(fp => ({
      _id: fp._id,
      date: fp.paymentDate || fp.createdAt,
      details: fp.remarks || 'Fee Payment',
      category: 'Fee',
      type: 'CREDIT',
      amount: fp.amountPaid,
      paymentMode: fp.paymentMode,
      monthsPaid: fp.monthsPaid,
      center: fp.centerId ? { _id: fp.centerId._id, centerName: fp.centerId.name || fp.centerId.centerName } : null,
    }));

    // Hostel Allocation
    const hostelRoom = await HostelRoom.findOne({ 'allocations.studentId': id }).populate('centerId', 'name');
    let hostelInfo = null;
    if (hostelRoom) {
      const allocation = hostelRoom.allocations.find(a => a.studentId.toString() === id);
      hostelInfo = {
        roomNumber: hostelRoom.roomNumber,
        roomType: hostelRoom.roomType,
        bedNumber: allocation?.bedNumber,
        center: hostelRoom.centerId?.name,
        totalBeds: hostelRoom.totalBeds,
        occupiedBeds: hostelRoom.occupiedBeds,
      };
    }

    // Mess Usage — last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const messUsages = await MessUsage.find({ studentId: id, date: { $gte: sevenDaysAgo } }).sort({ date: -1 });
    const messInfo = {
      totalMeals: messUsages.reduce((sum, u) => sum + u.scans.length, 0),
      last7Days: messUsages.map(u => ({
        date: u.date,
        meals: u.scans.map(s => s.mealType),
      })),
    };

    res.status(200).json({
      success: true,
      student,
      statistics: {
        transactions: transactions.length,
        totalPaid: feePayments.reduce((sum, p) => sum + p.amountPaid, 0),
        totalMeals: messInfo.totalMeals,
      },
      hostel: hostelInfo,
      mess: messInfo,
      data: { transactions }
    });
  } catch (error) { next(error); }
};
