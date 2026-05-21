import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import HostelRoom from '../models/HostelRoom.js';
import HostelFees from '../models/HostelFees.js';
import MessUsage from '../models/MessUsage.js';
import MessRegistration from '../models/MessRegistration.js';
import MessFees from '../models/MessFees.js';
import Book from '../models/Book.js';
import IssuedBook from '../models/IssuedBook.js';
import Center from '../models/Center.js';
import CenterExpense from '../models/CenterExpense.js';

// ─── HELPER ──────────────────────────────────────────────────────────────────
const generatePRN = () => {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `PRN-${year}-${rand}`;
};
const generateRFID = () => `RFID-${Date.now().toString().slice(-6)}`;
const receiptNo = () => `RCP-${Date.now()}`;

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export const getCenterDashboard = async (req, res, next) => {
  try {
    const { centerId } = req.params;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalStudents,
      hostelStudentsCount,
      messStudentsCount,
      issuedBooksData,
      rooms,
      payments,
      monthlyPayments,
    ] = await Promise.all([
      Student.countDocuments({ centerId, isActive: true }),
      Student.countDocuments({ centerId, isActive: true, 'facilities.hostel': true }),
      Student.countDocuments({ centerId, isActive: true, 'facilities.mess': true }),
      IssuedBook.find({ centerId }),
      HostelRoom.find({ centerId }),
      FeePayment.find({ centerId }),
      FeePayment.find({ centerId, paymentDate: { $gte: monthStart } }),
    ]);

    const today = new Date();
    const allStudents = await Student.find({ centerId, isActive: true }, 'validityEnd');
    const pendingFees = allStudents.filter(s => !s.validityEnd || new Date(s.validityEnd) < today).length;

    const totalBeds    = rooms.reduce((s, r) => s + r.totalBeds, 0);
    const occupiedBeds = rooms.reduce((s, r) => s + r.occupiedBeds, 0);
    const emptyRooms   = rooms.filter(r => r.occupiedBeds === 0).length;

    const issuedBooks   = issuedBooksData.filter(b => b.status === 'Issued').length;
    const overdueBooks  = issuedBooksData.filter(b => b.status === 'Overdue').length;
    const totalRevenue  = payments.reduce((s, p) => s + (p.amountPaid || 0), 0);
    const monthlyCollection = monthlyPayments.reduce((s, p) => s + (p.amountPaid || 0), 0);

    res.json({
      success: true,
      data: {
        totalStudents,
        hostelStudents: hostelStudentsCount,
        messStudents:   messStudentsCount,
        issuedBooks,
        overdueBooks,
        pendingFees,
        monthlyCollection,
        totalRevenue,
        totalBeds,
        occupiedBeds,
        emptyRooms,
        availableBeds: totalBeds - occupiedBeds,
        totalRooms: rooms.length,
      },
    });
  } catch (error) { next(error); }
};

// ─── ADMISSION ────────────────────────────────────────────────────────────────
export const getCenterStudents = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { search, scholarship } = req.query;
    const filter = { centerId };
    if (scholarship) filter.scholarshipStatus = scholarship;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { applicationId: { $regex: search, $options: 'i' } },
        { prn: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
      ];
    }
    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: students });
  } catch (error) { next(error); }
};

export const admitStudent = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const {
      applicationId, fullName, mobile, parentMobile, address, aadhaar, course,
      dob, percentage, scholarshipStatus,
      selectedFacilities, amountPaid, paymentMode, monthsPaid,
    } = req.body;

    if (!applicationId || !fullName || !mobile) {
      return res.status(400).json({ success: false, error: 'Name, mobile, applicationId are required' });
    }

    const existing = await Student.findOne({ applicationId });
    if (existing) return res.status(400).json({ success: false, error: 'Student already admitted with this ID' });

    const prn = generatePRN();
    const rfidCardNo = generateRFID();
    const validityStart = new Date();
    const validityEnd = new Date();
    
    // Check if student exists in Merit List Database
    const meritRecord = await MeritStudent.findOne({ rollNumber: applicationId });
    let schStatus = scholarshipStatus || 'Regular';
    if (meritRecord) {
      schStatus = meritRecord.scholarshipStatus || 'Scholarship';
      meritRecord.isConverted = true;
      await meritRecord.save();
    }
    
    // Scholarship gets 6 months free by default
    if (schStatus === 'Scholarship') {
      validityEnd.setMonth(validityEnd.getMonth() + 6);
    } else {
      validityEnd.setMonth(validityEnd.getMonth() + (Number(monthsPaid) || 1));
    }

    const student = await Student.create({
      applicationId, fullName, mobile, parentMobile, address, aadhaar, course, centerId,
      dob, percentage, prn, rfidCardNo,
      scholarshipStatus: schStatus,
      validityStart, validityEnd, isActive: true,
      facilities: selectedFacilities || {},
    });

    if (amountPaid && Number(amountPaid) > 0) {
      await FeePayment.create({
        studentId: student._id, centerId,
        amountPaid: Number(amountPaid),
        paymentMode: paymentMode || 'Cash',
        transactionId: receiptNo(),
        monthsPaid: Number(monthsPaid) || 1,
        validityExtendedTo: validityEnd,
        remarks: 'Admission Fee',
      });
    }

    res.status(201).json({ success: true, message: 'Admission successful', data: { student, prn, rfidCardNo, validityEnd } });
  } catch (error) { next(error); }
};

// ─── FEES ─────────────────────────────────────────────────────────────────────
export const getCenterFeeStatus = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { status } = req.query;
    const students = await Student.find({ centerId, isActive: true });
    const today = new Date();

    let result = students.map(s => {
      const isScholarship = s.scholarshipStatus === 'Scholarship';
      const startDate = s.validityStart || s.createdAt || today;
      
      // Scholarship gets 6 months free from validityStart/admission
      const freeUntil = isScholarship
        ? new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + 6))
        : null;
      const isInFreePeriod = isScholarship && freeUntil && today <= freeUntil;

      // If in free period, validity is extended to freeUntil in UI status
      const actualValidityEnd = isInFreePeriod ? freeUntil : s.validityEnd;
      
      const isExpired = actualValidityEnd ? new Date(actualValidityEnd) < today : true;
      const daysLeft = actualValidityEnd ? Math.ceil((new Date(actualValidityEnd) - today) / 86400000) : 0;
      
      let feeStatus = isInFreePeriod ? 'Paid' : (isExpired ? 'Pending' : daysLeft <= 7 ? 'Due Soon' : 'Paid');
      
      return { 
        _id: s._id, 
        fullName: s.fullName, 
        applicationId: s.applicationId, 
        prn: s.prn, 
        mobile: s.mobile, 
        scholarshipStatus: s.scholarshipStatus, 
        validityEnd: actualValidityEnd, 
        feeStatus, 
        daysLeft: Math.max(daysLeft, 0),
        isFree: isInFreePeriod,
        freeUntil
      };
    });

    if (status === 'pending') result = result.filter(s => s.feeStatus === 'Pending');
    if (status === 'due') result = result.filter(s => s.feeStatus === 'Due Soon');
    if (status === 'paid') result = result.filter(s => s.feeStatus === 'Paid');

    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

export const collectFee = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, amountPaid, paymentMode, monthsPaid, remarks } = req.body;

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    const today = new Date();
    const isScholarship = student.scholarshipStatus === 'Scholarship';
    const startDate = student.validityStart || student.createdAt || today;
    const freeUntil = isScholarship
      ? new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + 6))
      : null;
    const isInFreePeriod = isScholarship && freeUntil && today <= freeUntil;

    // If in free period, renew starting from the end of the free period. Otherwise renew from current validityEnd.
    const base = isInFreePeriod
      ? new Date(freeUntil)
      : (student.validityEnd && new Date(student.validityEnd) > today ? new Date(student.validityEnd) : today);

    base.setMonth(base.getMonth() + (Number(monthsPaid) || 1));
    student.validityEnd = base;
    await student.save();

    const txnId = receiptNo();
    const payment = await FeePayment.create({
      studentId, centerId,
      amountPaid: Number(amountPaid),
      monthsPaid: Number(monthsPaid) || 1,
      paymentMode: paymentMode || 'Cash',
      transactionId: txnId,
      validityExtendedTo: base,
      remarks: remarks || (isInFreePeriod ? 'Renewal after Scholarship Free Period' : 'Monthly Fee'),
    });

    res.json({ success: true, message: `Fee collected. Valid till ${base.toLocaleDateString()}`, data: { payment, student, receiptNo: txnId } });
  } catch (error) { next(error); }
};

export const getFeeHistory = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId } = req.query;
    const filter = { centerId };
    if (studentId) filter.studentId = studentId;
    const payments = await FeePayment.find(filter).populate('studentId', 'fullName applicationId prn').sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (error) { next(error); }
};

// ─── HOSTEL ───────────────────────────────────────────────────────────────────
export const getCenterRooms = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const rooms = await HostelRoom.find({ centerId }).populate('allocations.studentId', 'fullName applicationId prn mobile');
    res.json({ success: true, data: rooms });
  } catch (error) { next(error); }
};

export const addRoom = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { roomNumber, roomType, totalBeds } = req.body;
    const existing = await HostelRoom.findOne({ centerId, roomNumber });
    if (existing) return res.status(400).json({ success: false, error: 'Room number already exists' });
    const room = await HostelRoom.create({ centerId, roomNumber, roomType, totalBeds, occupiedBeds: 0, allocations: [] });
    res.status(201).json({ success: true, data: room });
  } catch (error) { next(error); }
};

export const allocateHostelBed = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, roomId, bedNumber } = req.body;

    const room = await HostelRoom.findOne({ _id: roomId, centerId });
    if (!room) return res.status(404).json({ success: false, error: 'Room not found' });
    if (room.occupiedBeds >= room.totalBeds) return res.status(400).json({ success: false, error: 'Room is full' });

    const alreadyAlloc = await HostelRoom.findOne({ centerId, 'allocations.studentId': studentId });
    if (alreadyAlloc) return res.status(400).json({ success: false, error: 'Student already allocated a bed' });

    const bed = bedNumber || `B${room.occupiedBeds + 1}`;
    room.allocations.push({ bedNumber: bed, studentId });
    room.occupiedBeds += 1;
    await room.save();

    res.json({ success: true, message: `Allocated Bed ${bed} in Room ${room.roomNumber}`, data: room });
  } catch (error) { next(error); }
};

export const deallocateHostelBed = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId } = req.body;

    const room = await HostelRoom.findOne({ centerId, 'allocations.studentId': studentId });
    if (!room) return res.status(404).json({ success: false, error: 'No allocation found for this student' });

    room.allocations = room.allocations.filter(a => a.studentId.toString() !== studentId);
    room.occupiedBeds = Math.max(0, room.occupiedBeds - 1);
    await room.save();

    res.json({ success: true, message: 'Student checked out from hostel', data: room });
  } catch (error) { next(error); }
};

export const collectHostelFee = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, amountPaid, paymentMode, monthsPaid } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    const txnId = receiptNo();
    const payment = await FeePayment.create({
      studentId, centerId,
      amountPaid: Number(amountPaid),
      monthsPaid: Number(monthsPaid) || 1,
      paymentMode: paymentMode || 'Cash',
      transactionId: txnId,
      validityExtendedTo: student.validityEnd || new Date(),
      remarks: 'Hostel Fee',
    });

    res.json({ success: true, data: { payment, receiptNo: txnId } });
  } catch (error) { next(error); }
};

// ── Hostel Fee Status ─────────────────────────────────────────────────────────
export const getHostelFeeStatus = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const rooms = await HostelRoom.find({ centerId })
      .populate({
        path: 'allocations.studentId',
        select: 'fullName applicationId prn mobile scholarshipStatus validityStart validityEnd createdAt',
      });

    const result = [];
    for (const room of rooms) {
      for (const alloc of (room.allocations || [])) {
        const student = alloc.studentId;
        if (!student) continue;

        const isScholarship = student.scholarshipStatus === 'Scholarship';
        const startDate = student.validityStart || student.createdAt;

        // Scholarship → 6 months free from start
        const freeUntil = isScholarship && startDate
          ? new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + 6))
          : null;
        const isInFreePeriod = isScholarship && freeUntil && now <= freeUntil;

        const paid = await HostelFees.findOne({ centerId, studentId: student._id, forMonth: currentMonth });
        const totalPaid = await HostelFees.aggregate([
          { $match: { centerId: room.centerId, studentId: student._id } },
          { $group: { _id: null, total: { $sum: '$amountPaid' } } },
        ]);

        result.push({
          studentId:      student._id,
          fullName:       student.fullName,
          prn:            student.prn || student.applicationId,
          mobile:         student.mobile,
          scholarshipStatus: student.scholarshipStatus,
          isScholarship,
          isInFreePeriod,
          freeUntil,
          startDate,
          endDate:        student.validityEnd,
          roomNumber:     room.roomNumber,
          roomType:       room.roomType,
          bedNumber:      alloc.bedNumber,
          currentMonth,
          isPaid:         isInFreePeriod ? true : !!paid,   // free period = treated as paid
          isFree:         isInFreePeriod,
          totalPaid:      totalPaid[0]?.total || 0,
          lastReceipt:    paid?.receiptNo || null,
        });
      }
    }
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

// ── Collect Hostel Fee (dedicated HostelFees model) ───────────────────────────
export const collectHostelFeeNew = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, amountPaid, paymentMode, forMonth, fine, isAdvance, remarks } = req.body;

    const student = await Student.findOne({ _id: studentId, centerId });
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    const now = new Date();
    const month = forMonth || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rcp = `HFEE-${Date.now()}`;

    const payment = await HostelFees.create({
      studentId, centerId,
      forMonth: month,
      amountPaid: Number(amountPaid),
      fine: Number(fine) || 0,
      paymentMode: paymentMode || 'Cash',
      isAdvance: isAdvance || false,
      receiptNo: rcp,
      remarks: remarks || 'Monthly Hostel Fee',
      paymentDate: now,
    });

    res.json({ success: true, message: 'Hostel fee collected', data: { payment, receiptNo: rcp } });
  } catch (error) { next(error); }
};

// ── Hostel Fee History ────────────────────────────────────────────────────────
export const getHostelFeeHistory = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId } = req.query;
    const filter = { centerId };
    if (studentId) filter.studentId = studentId;
    const history = await HostelFees.find(filter)
      .populate('studentId', 'fullName prn applicationId mobile')
      .sort({ paymentDate: -1 });
    res.json({ success: true, data: history });
  } catch (error) { next(error); }
};

// ─── MESS ─────────────────────────────────────────────────────────────────────

// Get all mess registrations for this center
export const getMessRegistrations = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { search, messType, active } = req.query;
    const filter = { centerId };
    if (messType) filter.messType = messType;
    if (active !== undefined) filter.isActive = active === 'true';
    if (search) filter.$or = [
      { prn: { $regex: search, $options: 'i' } },
    ];
    const regs = await MessRegistration.find(filter)
      .populate('studentId', 'fullName applicationId prn mobile')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: regs });
  } catch (error) { next(error); }
};

// Register a student for mess
export const registerMess = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, messType, startDate, endDate, monthlyFee, remarks } = req.body;
    if (!studentId || !messType || !startDate) {
      return res.status(400).json({ success: false, error: 'studentId, messType and startDate are required' });
    }
    const student = await Student.findOne({ _id: studentId, centerId });
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    const existing = await MessRegistration.findOne({ studentId, centerId, isActive: true });
    if (existing) return res.status(400).json({ success: false, error: 'Student already has an active mess registration' });

    const reg = await MessRegistration.create({
      studentId, prn: student.prn || student.applicationId, centerId,
      messType, startDate, endDate, monthlyFee: Number(monthlyFee) || 0,
      joinDate: new Date(), isActive: true, remarks,
    });
    // Also flag facility on student record
    student.facilities = { ...student.facilities.toObject?.() ?? student.facilities, mess: true };
    await student.save();

    res.status(201).json({ success: true, message: 'Mess registration successful', data: reg });
  } catch (error) { next(error); }
};

// Deactivate (cancel) a mess registration
export const cancelMessRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reg = await MessRegistration.findByIdAndUpdate(id, { isActive: false, endDate: new Date() }, { new: true });
    if (!reg) return res.status(404).json({ success: false, error: 'Registration not found' });
    res.json({ success: true, message: 'Mess registration cancelled', data: reg });
  } catch (error) { next(error); }
};

// ── Old helpers kept for backward compat ──────────────────────────────────────
export const getMessStudents = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const students = await Student.find({ centerId, 'facilities.mess': true, isActive: true });
    res.json({ success: true, data: students });
  } catch (error) { next(error); }
};

// ── Meal Tracking ──────────────────────────────────────────────────────────────
export const getMessLogs = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { date, studentId, mealType, prn } = req.query;
    const filter = { centerId };
    if (studentId) filter.studentId = studentId;
    if (mealType) filter.mealType = mealType;
    if (date) {
      const d = new Date(date);
      filter.scanTime = {
        $gte: new Date(new Date(d).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(d).setHours(23, 59, 59, 999)),
      };
    }
    // PRN-based lookup
    if (prn && !studentId) {
      const s = await Student.findOne({ centerId, prn });
      if (s) filter.studentId = s._id;
    }
    const logs = await MessUsage.find(filter)
      .populate('studentId', 'fullName applicationId prn rfidCardNo')
      .sort({ scanTime: -1 });
    res.json({ success: true, data: logs });
  } catch (error) { next(error); }
};

// Mark meal — accepts PRN or studentId
export const markMeal = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, prn, mealType } = req.body;

    let student = studentId
      ? await Student.findOne({ _id: studentId, centerId })
      : await Student.findOne({ prn, centerId });
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    // Check active mess registration
    const reg = await MessRegistration.findOne({ studentId: student._id, centerId, isActive: true });
    if (!reg) return res.status(400).json({ success: false, error: 'Student is not registered for mess' });

    const log = await MessUsage.create({
      studentId: student._id, centerId, mealType, scanTime: new Date(), accessGranted: true
    });
    res.status(201).json({ success: true, data: { log, student: { fullName: student.fullName, prn: student.prn } } });
  } catch (error) { next(error); }
};

export const getMessDailySummary = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { date } = req.query;
    const d = date ? new Date(date) : new Date();
    const start = new Date(d); start.setHours(0, 0, 0, 0);
    const end   = new Date(d); end.setHours(23, 59, 59, 999);

    const [logs, veg, nonVeg] = await Promise.all([
      MessUsage.find({ centerId, scanTime: { $gte: start, $lte: end } }),
      MessRegistration.countDocuments({ centerId, isActive: true, messType: 'Veg' }),
      MessRegistration.countDocuments({ centerId, isActive: true, messType: 'Non-Veg' }),
    ]);
    const breakfast = logs.filter(l => l.mealType === 'Breakfast').length;
    const lunch     = logs.filter(l => l.mealType === 'Lunch').length;
    const dinner    = logs.filter(l => l.mealType === 'Dinner').length;

    res.json({
      success: true,
      data: { date: d.toLocaleDateString(), breakfast, lunch, dinner, total: breakfast + lunch + dinner, vegCount: veg, nonVegCount: nonVeg }
    });
  } catch (error) { next(error); }
};

// ── Mess Fee Status ────────────────────────────────────────────────────────────
export const getMessFeeStatus = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const regs = await MessRegistration.find({ centerId, isActive: true })
      .populate('studentId', 'fullName applicationId prn mobile scholarshipStatus validityStart validityEnd createdAt');

    const result = await Promise.all(regs.map(async reg => {
      const student = reg.studentId;
      const isScholarship = student?.scholarshipStatus === 'Scholarship';
      const startDate = student?.validityStart || student?.createdAt || reg.startDate;

      // Scholarship → 6 months free
      const freeUntil = isScholarship && startDate
        ? new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + 6))
        : null;
      const isInFreePeriod = isScholarship && freeUntil && now <= freeUntil;

      const paid = await MessFees.findOne({ registrationId: reg._id, forMonth: currentMonth });
      const totalPaid = await MessFees.aggregate([
        { $match: { registrationId: reg._id } },
        { $group: { _id: null, total: { $sum: '$amountPaid' } } }
      ]);
      const daysPast = Math.max(0, Math.floor((now - new Date(reg.startDate)) / 86400000));
      const fine = !isInFreePeriod && !paid && daysPast > 10 ? Math.min(daysPast - 10, 30) * 5 : 0;

      return {
        _id:            reg._id,
        student,
        prn:            reg.prn,
        messType:       reg.messType,
        startDate:      reg.startDate,
        endDate:        reg.endDate || student?.validityEnd,
        scholarshipStatus: student?.scholarshipStatus,
        isScholarship,
        isInFreePeriod,
        freeUntil,
        monthlyFee:     isInFreePeriod ? 0 : reg.monthlyFee,
        currentMonth,
        isPaid:         isInFreePeriod ? true : !!paid,
        isFree:         isInFreePeriod,
        fine,
        totalPaid:      totalPaid[0]?.total || 0,
      };
    }));

    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

export const collectMessFee = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { registrationId, studentId, amountPaid, paymentMode, forMonth, fine, isAdvance, remarks } = req.body;

    const reg = await MessRegistration.findOne({ _id: registrationId, centerId });
    if (!reg) return res.status(404).json({ success: false, error: 'Mess registration not found' });

    const now = new Date();
    const month = forMonth || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rcp = `MESS-${Date.now()}`;

    const payment = await MessFees.create({
      studentId: studentId || reg.studentId,
      registrationId,
      centerId,
      forMonth: month,
      amountPaid: Number(amountPaid),
      fine: Number(fine) || 0,
      paymentMode: paymentMode || 'Cash',
      isAdvance: isAdvance || false,
      receiptNo: rcp,
      remarks: remarks || 'Monthly Mess Fee',
      paymentDate: now,
    });

    res.json({ success: true, message: 'Mess fee collected', data: { payment, receiptNo: rcp } });
  } catch (error) { next(error); }
};

export const getMessFeeHistory = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { studentId, registrationId } = req.query;
    const filter = { centerId };
    if (studentId) filter.studentId = studentId;
    if (registrationId) filter.registrationId = registrationId;
    const history = await MessFees.find(filter)
      .populate('studentId', 'fullName prn applicationId')
      .sort({ paymentDate: -1 });
    res.json({ success: true, data: history });
  } catch (error) { next(error); }
};

// Mess Dashboard stats
export const getMessDashboard = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
    const todayEnd   = new Date(now); todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalRegs, vegCount, nonVegCount, todayLogs, monthlyFees, paidThisMonth] = await Promise.all([
      MessRegistration.countDocuments({ centerId, isActive: true }),
      MessRegistration.countDocuments({ centerId, isActive: true, messType: 'Veg' }),
      MessRegistration.countDocuments({ centerId, isActive: true, messType: 'Non-Veg' }),
      MessUsage.find({ centerId, scanTime: { $gte: todayStart, $lte: todayEnd } }),
      MessFees.find({ centerId, paymentDate: { $gte: monthStart } }),
      MessFees.distinct('registrationId', { centerId, forMonth: currentMonth }),
    ]);

    const monthlyCollection = monthlyFees.reduce((s, f) => s + f.amountPaid, 0);
    const pendingCount = totalRegs - paidThisMonth.length;

    // Student-wise pending fees
    const allRegs = await MessRegistration.find({ centerId, isActive: true })
      .populate('studentId', 'fullName prn applicationId mobile');
    const pendingStudents = await Promise.all(
      allRegs.map(async reg => {
        const paid = await MessFees.findOne({ registrationId: reg._id, forMonth: currentMonth });
        if (paid) return null;
        const daysPast = Math.max(0, Math.floor((now - new Date(reg.startDate)) / 86400000));
        const fine = daysPast > 10 ? Math.min(daysPast - 10, 30) * 5 : 0;
        return { reg, student: reg.studentId, fine, dueAmount: reg.monthlyFee + fine };
      })
    );

    res.json({
      success: true,
      data: {
        totalMessStudents: totalRegs,
        vegCount,
        nonVegCount,
        todayMealCount: todayLogs.length,
        todayBreakfast: todayLogs.filter(l => l.mealType === 'Breakfast').length,
        todayLunch:     todayLogs.filter(l => l.mealType === 'Lunch').length,
        todayDinner:    todayLogs.filter(l => l.mealType === 'Dinner').length,
        monthlyCollection,
        pendingCount,
        pendingStudents: pendingStudents.filter(Boolean),
      },
    });
  } catch (error) { next(error); }
};

// ─── LIBRARY ──────────────────────────────────────────────────────────────────
export const getCenterBooks = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { search, category } = req.query;
    const filter = { centerId, isActive: true };
    if (category) filter.category = category;
    if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { author: { $regex: search, $options: 'i' } }];
    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: books });
  } catch (error) { next(error); }
};

export const addBook = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { title, author, isbn, category, language, totalCopies, shelfLocation } = req.body;
    const book = await Book.create({
      centerId, title, author, isbn, category, language, shelfLocation,
      totalCopies: Number(totalCopies) || 1,
      availableCopies: Number(totalCopies) || 1,
    });
    res.status(201).json({ success: true, data: book });
  } catch (error) { next(error); }
};

export const issueBook = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { bookId, studentId } = req.body;

    const book = await Book.findOne({ _id: bookId, centerId });
    if (!book) return res.status(404).json({ success: false, error: 'Book not found' });
    if (book.availableCopies <= 0) return res.status(400).json({ success: false, error: 'No copies available' });

    const student = await Student.findOne({ _id: studentId, centerId });
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });

    const overdue = await IssuedBook.findOne({ studentId, status: 'Overdue' });
    if (overdue) return res.status(400).json({ success: false, error: 'Student has overdue books. Clear dues first.' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const issued = await IssuedBook.create({ bookId, studentId, centerId, dueDate });
    book.availableCopies -= 1;
    await book.save();

    res.status(201).json({ success: true, message: `Book issued. Due: ${dueDate.toLocaleDateString()}`, data: issued });
  } catch (error) { next(error); }
};

export const returnBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await IssuedBook.findById(id).populate('bookId');
    if (!record) return res.status(404).json({ success: false, error: 'Issue record not found' });
    if (record.status === 'Returned') return res.status(400).json({ success: false, error: 'Already returned' });

    const today = new Date();
    const daysLate = Math.max(0, Math.ceil((today - new Date(record.dueDate)) / 86400000));
    const fine = daysLate * 5;

    record.returnDate = today;
    record.fine = fine;
    record.status = 'Returned';
    await record.save();

    await Book.findByIdAndUpdate(record.bookId._id, { $inc: { availableCopies: 1 } });

    res.json({ success: true, message: fine > 0 ? `Returned with fine ₹${fine}` : 'Returned successfully', data: { record, fine } });
  } catch (error) { next(error); }
};

export const getIssuedBooks = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { status, studentId } = req.query;
    const filter = { centerId };
    if (status) filter.status = status;
    if (studentId) filter.studentId = studentId;

    // Auto-mark overdue
    await IssuedBook.updateMany({ centerId, status: 'Issued', dueDate: { $lt: new Date() } }, { $set: { status: 'Overdue' } });

    const records = await IssuedBook.find(filter)
      .populate('bookId', 'title author isbn')
      .populate('studentId', 'fullName applicationId prn mobile')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};

export const payFine = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await IssuedBook.findById(id);
    if (!record) return res.status(404).json({ success: false, error: 'Record not found' });
    record.fine = 0;
    record.finePaid = true;
    await record.save();
    res.json({ success: true, message: 'Fine cleared', data: record });
  } catch (error) { next(error); }
};

// ─── ACCOUNTS MODULE ─────────────────────────────────────────────────────────

export const getAccountsDashboard = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart  = new Date(now.getFullYear(), 0, 1);

    const [feePayments, hostelFees, messFees, expenses, students] = await Promise.all([
      FeePayment.find({ centerId }),
      HostelFees.find({ centerId }),
      MessFees.find({ centerId }),
      CenterExpense.find({ centerId }),
      Student.find({ centerId, isActive: true }, 'scholarshipStatus validityEnd'),
    ]);

    const sum = (arr, field = 'amountPaid') => arr.reduce((s, x) => s + (x[field] || 0), 0);
    const inMonth = (arr, f = 'paymentDate') => arr.filter(x => new Date(x[f]) >= monthStart);

    const incomeExpenses = expenses.filter(e => e.type === 'Income');
    const expenseList    = expenses.filter(e => e.type === 'Expense');
    const feeIncome    = sum(feePayments);
    const hostelIncome = sum(hostelFees);
    const messIncome   = sum(messFees);
    const otherIncome  = sum(incomeExpenses, 'amount');
    const totalIncome  = feeIncome + hostelIncome + messIncome + otherIncome;
    const totalExpense = sum(expenseList, 'amount');
    const netBalance   = totalIncome - totalExpense;

    // Last 6 months trend
    const monthlyStats = [];
    for (let i = 5; i >= 0; i--) {
      const d   = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const inR = x => new Date(x) >= d && new Date(x) <= end;
      monthlyStats.push({
        label:   d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        income:  sum(feePayments.filter(x => inR(x.paymentDate))) +
                 sum(hostelFees.filter(x => inR(x.paymentDate))) +
                 sum(messFees.filter(x => inR(x.paymentDate))),
        expense: sum(expenseList.filter(x => inR(x.date)), 'amount'),
      });
    }

    const expenseByCategory = {};
    expenseList.forEach(e => { expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount; });

    res.json({ success: true, data: {
      totalIncome, totalExpense, netBalance,
      feeIncome, hostelIncome, messIncome, otherIncome,
      monthlyFeeIncome:    sum(inMonth(feePayments)),
      monthlyHostelIncome: sum(inMonth(hostelFees)),
      monthlyMessIncome:   sum(inMonth(messFees)),
      monthlyExpense:      sum(inMonth(expenseList, 'date'), 'amount'),
      totalStudents: students.length,
      pendingFeeCount: students.filter(s => s.validityEnd && new Date(s.validityEnd) < now).length,
      scholarshipCount: students.filter(s => s.scholarshipStatus === 'Scholarship').length,
      monthlyStats, expenseByCategory,
    }});
  } catch (error) { next(error); }
};

export const getExpenses = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { type, category, from, to } = req.query;
    const filter = { centerId };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to)   filter.date.$lte = new Date(new Date(to).setHours(23, 59, 59));
    }
    const records = await CenterExpense.find(filter).sort({ date: -1 });
    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};

export const addExpense = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { type, category, amount, description, date, paymentMode, addedBy } = req.body;
    if (!type || !category || !amount)
      return res.status(400).json({ success: false, error: 'type, category and amount required' });
    const rcp = `${type === 'Expense' ? 'EXP' : 'INC'}-${Date.now()}`;
    const record = await CenterExpense.create({
      centerId, type, category, amount: Number(amount), description,
      paymentMode: paymentMode || 'Cash',
      date: date ? new Date(date) : new Date(),
      receiptNo: rcp, addedBy,
    });
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    await CenterExpense.findByIdAndDelete(id);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) { next(error); }
};

export const getFeeCollectionReport = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const { from, to, type } = req.query;
    const df = {};
    if (from) df.$gte = new Date(from);
    if (to)   df.$lte = new Date(new Date(to).setHours(23, 59, 59));

    const results = [];

    if (!type || type === 'admission') {
      const f = { centerId }; if (from || to) f.paymentDate = df;
      const r = await FeePayment.find(f).populate('studentId', 'fullName prn applicationId scholarshipStatus').sort({ paymentDate: -1 });
      r.forEach(x => results.push({ _id: x._id, source: 'Admission', studentName: x.studentId?.fullName, prn: x.studentId?.prn || x.studentId?.applicationId, scholarshipStatus: x.studentId?.scholarshipStatus, amount: x.amountPaid, mode: x.paymentMode, date: x.paymentDate, receiptNo: x.transactionId }));
    }
    if (!type || type === 'hostel') {
      const f = { centerId }; if (from || to) f.paymentDate = df;
      const r = await HostelFees.find(f).populate('studentId', 'fullName prn applicationId scholarshipStatus').sort({ paymentDate: -1 });
      r.forEach(x => results.push({ _id: x._id, source: 'Hostel', studentName: x.studentId?.fullName, prn: x.studentId?.prn || x.studentId?.applicationId, scholarshipStatus: x.studentId?.scholarshipStatus, amount: x.amountPaid, mode: x.paymentMode, date: x.paymentDate, receiptNo: x.receiptNo }));
    }
    if (!type || type === 'mess') {
      const f = { centerId }; if (from || to) f.paymentDate = df;
      const r = await MessFees.find(f).populate('studentId', 'fullName prn applicationId scholarshipStatus').sort({ paymentDate: -1 });
      r.forEach(x => results.push({ _id: x._id, source: 'Mess', studentName: x.studentId?.fullName, prn: x.studentId?.prn || x.studentId?.applicationId, scholarshipStatus: x.studentId?.scholarshipStatus, amount: x.amountPaid, mode: x.paymentMode, date: x.paymentDate, receiptNo: x.receiptNo }));
    }

    results.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, data: results, total: results.reduce((s, r) => s + r.amount, 0) });
  } catch (error) { next(error); }
};
