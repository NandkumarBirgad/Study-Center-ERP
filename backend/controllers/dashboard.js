import Student from '../models/Student.js';
import Center from '../models/Center.js';
import FeePayment from '../models/FeePayment.js';
import Expense from '../models/Expense.js';
import HostelRoom from '../models/HostelRoom.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Students
    const totalStudents = await Student.countDocuments({ isActive: true });

    // 2. Scholarship Students Count
    const scholarshipStudents = await Student.countDocuments({ scholarshipStatus: 'Scholarship', isActive: true });

    // 3. Monthly Revenue (Total fees paid this month)
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const feePayments = await FeePayment.aggregate([
      { $match: { paymentDate: { $gte: currentMonth } } },
      { $group: { _id: null, totalRevenue: { $sum: "$amountPaid" } } }
    ]);
    const monthlyRevenue = feePayments.length > 0 ? feePayments[0].totalRevenue : 0;

    // 4. Expenses (Total expenses this month)
    const expenses = await Expense.aggregate([
      { $match: { date: { $gte: currentMonth } } },
      { $group: { _id: null, totalExpenses: { $sum: "$amount" } } }
    ]);
    const monthlyExpenses = expenses.length > 0 ? expenses[0].totalExpenses : 0;

    // 5. Hostel Occupancy
    const hostelRooms = await HostelRoom.aggregate([
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: "$totalBeds" },
          totalOccupied: { $sum: "$occupiedBeds" }
        }
      }
    ]);
    const hostelCapacity = hostelRooms.length > 0 ? hostelRooms[0].totalCapacity : 0;
    const hostelOccupied = hostelRooms.length > 0 ? hostelRooms[0].totalOccupied : 0;

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        scholarshipStudents,
        monthlyRevenue,
        monthlyExpenses,
        hostelCapacity,
        hostelOccupied
      }
    });
  } catch (error) {
    next(error);
  }
};
