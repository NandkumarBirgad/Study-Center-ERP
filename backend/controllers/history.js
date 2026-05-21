import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import HostelRoom from '../models/HostelRoom.js';
import MessUsage from '../models/MessUsage.js';
import IssuedBook from '../models/IssuedBook.js';
import AccessLog from '../models/AccessLog.js';

/**
 * GET /api/history/:prn
 * Returns complete student history by PRN number
 */
export const getStudentHistory = async (req, res, next) => {
  try {
    const { prn } = req.params;

    // Find student by PRN
    const student = await Student.findOne({ prn }).populate('centerId', 'name location');
    if (!student) {
      return res.status(404).json({ 
        success: false, 
        error: `No student found with PRN: ${prn}` 
      });
    }

    const studentId = student._id;

    // 1. Fee Payments
    const feePayments = await FeePayment.find({ studentId })
      .sort({ createdAt: -1 })
      .populate('centerId', 'name');

    // 2. Hostel Allocation
    const hostelRoom = await HostelRoom.findOne({ 'allocations.studentId': studentId })
      .populate('centerId', 'name');
    
    let hostelInfo = null;
    if (hostelRoom) {
      const alloc = hostelRoom.allocations.find(a => a.studentId.toString() === studentId.toString());
      hostelInfo = {
        roomNumber: hostelRoom.roomNumber,
        bedNumber: alloc?.bedNumber,
        roomType: hostelRoom.roomType,
        center: hostelRoom.centerId?.name,
      };
    }

    // 3. Mess Usage (all time)
    const messUsages = await MessUsage.find({ studentId }).sort({ date: -1 });
    const mealsBreakdown = { Breakfast: 0, Lunch: 0, Dinner: 0 };
    messUsages.forEach(u => {
      u.scans.forEach(s => {
        if (mealsBreakdown[s.mealType] !== undefined) mealsBreakdown[s.mealType]++;
      });
    });

    // 4. Library (issued books)
    const issuedBooks = await IssuedBook.find({ studentId })
      .sort({ createdAt: -1 })
      .populate('bookId', 'title author isbn category');

    // 5. Access Logs (last 30 entries)
    const accessLogs = await AccessLog.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(30);

    // 6. Summary stats
    const today = new Date();
    const isValid = student.validityEnd && new Date(student.validityEnd) > today;
    const daysLeft = student.validityEnd 
      ? Math.max(0, Math.ceil((new Date(student.validityEnd) - today) / (1000 * 60 * 60 * 24))) 
      : 0;

    res.json({
      success: true,
      data: {
        // Student profile
        student: {
          _id: student._id,
          prn: student.prn,
          applicationId: student.applicationId,
          fullName: student.fullName,
          mobile: student.mobile,
          parentMobile: student.parentMobile,
          rfidCardNo: student.rfidCardNo,
          center: student.centerId?.name,
          scholarshipStatus: student.scholarshipStatus,
          course: student.course,
          dob: student.dob,
          address: student.address,
          localAddress: student.localAddress,
          targetedPost: student.targetedPost,
          aimOfLife: student.aimOfLife,
          hobbies: student.hobbies,
          qualifyExams: student.qualifyExams,
          facilities: student.facilities,
          isActive: student.isActive,
          admissionDate: student.createdAt,
        },
        // Validity
        validity: {
          start: student.validityStart,
          end: student.validityEnd,
          isValid,
          daysLeft,
          status: !student.validityEnd ? 'Not Set' : isValid ? daysLeft <= 7 ? 'Expiring Soon' : 'Active' : 'Expired',
        },
        // Fee history
        fees: {
          totalPaid: feePayments.reduce((sum, f) => sum + f.amountPaid, 0),
          paymentCount: feePayments.length,
          history: feePayments.map(f => ({
            _id: f._id,
            amount: f.amountPaid,
            mode: f.paymentMode,
            months: f.monthsPaid,
            date: f.createdAt,
            remarks: f.remarks,
          }))
        },
        // Hostel
        hostel: hostelInfo,
        // Mess
        mess: {
          totalMeals: messUsages.reduce((sum, u) => sum + u.scans.length, 0),
          breakdown: mealsBreakdown,
          recentLogs: messUsages.slice(0, 14).map(u => ({
            date: u.date,
            meals: u.scans.map(s => s.mealType),
          })),
        },
        // Library
        library: {
          totalIssued: issuedBooks.length,
          currentlyHeld: issuedBooks.filter(b => b.status === 'Issued' || b.status === 'Overdue').length,
          totalFine: issuedBooks.reduce((sum, b) => sum + (b.fine || 0), 0),
          books: issuedBooks.map(b => ({
            _id: b._id,
            title: b.bookId?.title,
            author: b.bookId?.author,
            isbn: b.bookId?.isbn,
            issueDate: b.issueDate,
            dueDate: b.dueDate,
            returnDate: b.returnDate,
            status: b.status,
            fine: b.fine,
          })),
        },
        // Access logs
        accessLogs: accessLogs.map(l => ({
          _id: l._id,
          facility: l.facilityType,
          status: l.status,
          reason: l.reason,
          time: l.createdAt,
        })),
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/history/search?q=name_or_mobile_or_prn
 * Quick lookup to find student PRN
 */
export const searchStudent = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, error: 'Query required' });

    const students = await Student.find({
      $or: [
        { prn: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
        { applicationId: { $regex: q, $options: 'i' } },
        { mobile: q },
        { rfidCardNo: q },
      ]
    }).populate('centerId', 'name').limit(10).select('prn applicationId fullName mobile rfidCardNo centerId scholarshipStatus isActive');

    res.json({ success: true, data: students });
  } catch (error) {
    next(error);
  }
};
