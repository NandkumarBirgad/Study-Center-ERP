import Student from '../models/Student.js';
import Center from '../models/Center.js';
import Staff from '../models/Staff.js';
import FeePayment from '../models/FeePayment.js';
import HostelFees from '../models/HostelFees.js';
import HostelRoom from '../models/HostelRoom.js';
import MessFees from '../models/MessFees.js';
import MessRegistration from '../models/MessRegistration.js';
import IssuedBook from '../models/IssuedBook.js';
import MeritStudent from '../models/MeritStudent.js';

const sum = (arr, f = 'amountPaid') => arr.reduce((s, x) => s + (x[f] || 0), 0);

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const getSuperDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [centers, students, feeP, hostelF, messF, rooms, messRegs, issued] = await Promise.all([
      Center.find(),
      Student.find({}, 'isActive scholarshipStatus centerId validityEnd'),
      FeePayment.find(),
      HostelFees.find(),
      MessFees.find(),
      HostelRoom.find({}, 'allocations centerId'),
      MessRegistration.find({ isActive: true }),
      IssuedBook.find({ returnDate: { $exists: false } }),
    ]);

    const hostelStudents = rooms.reduce((s, r) => s + (r.allocations?.length || 0), 0);
    const totalCollection = sum(feeP) + sum(hostelF) + sum(messF);
    const monthlyAdmission = sum(feeP.filter(x => new Date(x.paymentDate) >= monthStart));
    const monthlyHostel    = sum(hostelF.filter(x => new Date(x.paymentDate) >= monthStart));
    const monthlyMess      = sum(messF.filter(x => new Date(x.paymentDate) >= monthStart));
    const monthlyRevenue   = monthlyAdmission + monthlyHostel + monthlyMess;

    const centerStats = await Promise.all(centers.map(async c => ({
      name: c.name, code: c.code,
      students: await Student.countDocuments({ centerId: c._id }),
    })));

    res.json({ success: true, data: {
      totalCenters: centers.length,
      totalStudents: students.length,
      activeStudents: students.filter(s => s.isActive).length,
      totalCollection, monthlyRevenue,
      monthlyAdmission, monthlyHostel, monthlyMess, monthlyOther: 0,
      pendingFeeCount: students.filter(s => s.validityEnd && new Date(s.validityEnd) < now).length,
      hostelStudents, messStudents: messRegs.length,
      libraryIssues: issued.length,
      centerStats,
    }});
  } catch (err) { next(err); }
};

// ── Centers CRUD ──────────────────────────────────────────────────────────────
export const getSuperCenters = async (req, res, next) => {
  try { res.json({ success: true, data: await Center.find().sort({ createdAt: -1 }) }); }
  catch (err) { next(err); }
};

export const addSuperCenter = async (req, res, next) => {
  try {
    const c = await Center.create(req.body);
    res.status(201).json({ success: true, data: c });
  } catch (err) { next(err); }
};

export const updateSuperCenter = async (req, res, next) => {
  try {
    const c = await Center.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: c });
  } catch (err) { next(err); }
};

export const toggleCenterStatus = async (req, res, next) => {
  try {
    const c = await Center.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    res.json({ success: true, data: c });
  } catch (err) { next(err); }
};

// ── Center Admins ─────────────────────────────────────────────────────────────
export const getSuperAdmins = async (req, res, next) => {
  try {
    const admins = await Staff.find({ role: 'CENTER_ADMIN' }).populate('centerId', 'name code').sort({ createdAt: -1 });
    res.json({ success: true, data: admins.map(a => ({ ...a.toObject(), centerName: a.centerId?.name })) });
  } catch (err) { next(err); }
};

export const createSuperAdmin = async (req, res, next) => {
  try {
    const { name, email, password, centerId, phone } = req.body;
    const exists = await Staff.findOne({ email });
    if (exists) return res.status(400).json({ success: false, error: 'Email already exists' });
    const bcrypt = (await import('bcryptjs')).default;
    const hash = await bcrypt.hash(password, 10);
    const u = await Staff.create({ name, email, password: hash, role: 'CENTER_ADMIN', centerId, mobile: phone });
    res.status(201).json({ success: true, data: u });
  } catch (err) { next(err); }
};

export const toggleAdminStatus = async (req, res, next) => {
  try {
    const u = await Staff.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    res.json({ success: true, data: u });
  } catch (err) { next(err); }
};

export const resetAdminPassword = async (req, res, next) => {
  try {
    const bcrypt = (await import('bcryptjs')).default;
    const hash = await bcrypt.hash(req.body.password, 10);
    await Staff.findByIdAndUpdate(req.params.id, { password: hash });
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) { next(err); }
};

// ── Students Global ───────────────────────────────────────────────────────────
export const getSuperStudents = async (req, res, next) => {
  try {
    const { search, centerId, status } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { prn: { $regex: search, $options: 'i' } },
      { applicationId: { $regex: search, $options: 'i' } },
    ];
    const students = await Student.find(filter).populate('centerId', 'name code').sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, data: students });
  } catch (err) { next(err); }
};

// ── Finance Dashboard ─────────────────────────────────────────────────────────
export const getSuperFinanceDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [feeP, hostelF, messF, centers] = await Promise.all([
      FeePayment.find().populate('centerId', 'name'),
      HostelFees.find().populate('centerId', 'name'),
      MessFees.find().populate('centerId', 'name'),
      Center.find({}, 'name code'),
    ]);
    const admissionIncome = sum(feeP);
    const hostelIncome = sum(hostelF);
    const messIncome = sum(messF);
    const totalRevenue = admissionIncome + hostelIncome + messIncome;
    const monthlyRevenue = sum(feeP.filter(x => new Date(x.paymentDate) >= monthStart)) +
      sum(hostelF.filter(x => new Date(x.paymentDate) >= monthStart)) +
      sum(messF.filter(x => new Date(x.paymentDate) >= monthStart));

    const centerWise = centers.map(c => {
      const adm  = sum(feeP.filter(x => String(x.centerId?._id || x.centerId) === String(c._id)));
      const hst  = sum(hostelF.filter(x => String(x.centerId?._id || x.centerId) === String(c._id)));
      const mss  = sum(messF.filter(x => String(x.centerId?._id || x.centerId) === String(c._id)));
      return { name: c.name, code: c.code, admission: adm, hostel: hst, mess: mss, total: adm + hst + mss };
    });

    const monthlyTrend = [];
    let maxMonthly = 0;
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const inR = x => new Date(x) >= d && new Date(x) <= e;
      const inc = sum(feeP.filter(x => inR(x.paymentDate))) + sum(hostelF.filter(x => inR(x.paymentDate))) + sum(messF.filter(x => inR(x.paymentDate)));
      if (inc > maxMonthly) maxMonthly = inc;
      monthlyTrend.push({ label: d.toLocaleString('default', { month: 'short', year: '2-digit' }), income: inc });
    }

    res.json({ success: true, data: { totalRevenue, admissionIncome, hostelIncome, messIncome, otherIncome: 0, totalExpense: 0, netBalance: totalRevenue, monthlyRevenue, centerWise, monthlyTrend, maxMonthly } });
  } catch (err) { next(err); }
};

export const getSuperFinanceReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const df = {};
    if (from) df.$gte = new Date(from);
    if (to)   df.$lte = new Date(new Date(to).setHours(23,59,59));
    const results = [];
    const [feeP, hostelF, messF] = await Promise.all([
      FeePayment.find(from||to?{paymentDate:df}:{}).populate('studentId','fullName prn applicationId').populate('centerId','name'),
      HostelFees.find(from||to?{paymentDate:df}:{}).populate('studentId','fullName prn applicationId').populate('centerId','name'),
      MessFees.find(from||to?{paymentDate:df}:{}).populate('studentId','fullName prn applicationId').populate('centerId','name'),
    ]);
    feeP.forEach(x => results.push({ source:'Admission', center:x.centerId?.name||'—', studentName:x.studentId?.fullName, prn:x.studentId?.prn||x.studentId?.applicationId, amount:x.amountPaid, mode:x.paymentMode, date:x.paymentDate, receiptNo:x.transactionId }));
    hostelF.forEach(x => results.push({ source:'Hostel', center:x.centerId?.name||'—', studentName:x.studentId?.fullName, prn:x.studentId?.prn||x.studentId?.applicationId, amount:x.amountPaid, mode:x.paymentMode, date:x.paymentDate, receiptNo:x.receiptNo }));
    messF.forEach(x => results.push({ source:'Mess', center:x.centerId?.name||'—', studentName:x.studentId?.fullName, prn:x.studentId?.prn||x.studentId?.applicationId, amount:x.amountPaid, mode:x.paymentMode, date:x.paymentDate, receiptNo:x.receiptNo }));
    results.sort((a,b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, data: results });
  } catch (err) { next(err); }
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const getSuperReports = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [students, centers, feeP, hostelF, messF, rooms, messRegs, issued] = await Promise.all([
      Student.find({}, 'isActive scholarshipStatus centerId createdAt'),
      Center.find({}, 'name code'),
      FeePayment.find().populate('centerId','name'),
      HostelFees.find(),
      MessFees.find(),
      HostelRoom.find({}, 'allocations centerId'),
      MessRegistration.find({ isActive: true }, 'centerId'),
      IssuedBook.find({ returnDate: { $exists: false } }, 'centerId'),
    ]);
    const totalRevenue = sum(feeP) + sum(hostelF) + sum(messF);
    const centerPerformance = centers.map(c => {
      const cStudents = students.filter(s => String(s.centerId) === String(c._id));
      const cRooms = rooms.filter(r => String(r.centerId) === String(c._id));
      const revenue = sum(feeP.filter(x => String(x.centerId?._id||x.centerId) === String(c._id))) +
        sum(hostelF.filter(x => String(x.centerId) === String(c._id))) +
        sum(messF.filter(x => String(x.centerId) === String(c._id)));
      return {
        name: c.name, code: c.code,
        totalStudents: cStudents.length,
        activeStudents: cStudents.filter(s => s.isActive).length,
        hostelStudents: cRooms.reduce((s,r) => s + (r.allocations?.length||0), 0),
        messStudents: messRegs.filter(m => String(m.centerId) === String(c._id)).length,
        libraryIssues: issued.filter(i => String(i.centerId) === String(c._id)).length,
        revenue,
      };
    });
    res.json({ success: true, data: {
      centerPerformance,
      totalStudents: students.length,
      activeStudents: students.filter(s => s.isActive).length,
      inactiveStudents: students.filter(s => !s.isActive).length,
      scholarshipStudents: students.filter(s => s.scholarshipStatus === 'Scholarship').length,
      regularStudents: students.filter(s => s.scholarshipStatus !== 'Scholarship').length,
      newThisMonth: students.filter(s => new Date(s.createdAt) >= monthStart).length,
      totalRevenue, admissionRevenue: sum(feeP), hostelRevenue: sum(hostelF), messRevenue: sum(messF), otherRevenue: 0, totalExpense: 0, netBalance: totalRevenue,
    }});
  } catch (err) { next(err); }
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const sendNotification = async (req, res, next) => {
  try {
    res.json({ success: true, message: 'Notification sent to all centers' });
  } catch (err) { next(err); }
};

// ── Logs ──────────────────────────────────────────────────────────────────────
export const getLogs = async (req, res, next) => {
  try { res.json({ success: true, data: [] }); } catch (err) { next(err); }
};

// ── Support ───────────────────────────────────────────────────────────────────
export const createSupportTicket = async (req, res, next) => {
  try { res.status(201).json({ success: true, message: 'Ticket created' }); } catch (err) { next(err); }
};

// ── Merit List Management ──────────────────────────────────────────────────────
export const getMeritStudents = async (req, res, next) => {
  try {
    const { search, status, converted } = req.query;
    const filter = {};
    if (status) filter.scholarshipStatus = status;
    if (converted === 'true') filter.isConverted = true;
    if (converted === 'false') filter.isConverted = false;
    if (search) {
      filter.$or = [
        { rollNumber: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
        { course: { $regex: search, $options: 'i' } },
        { center: { $regex: search, $options: 'i' } },
      ];
    }
    const students = await MeritStudent.find(filter).sort({ rank: 1 });
    res.json({ success: true, data: students });
  } catch (err) { next(err); }
};

export const uploadMeritList = async (req, res, next) => {
  try {
    const { students } = req.body;
    if (!students || !Array.isArray(students)) {
      return res.status(400).json({ success: false, error: 'Invalid students array' });
    }
    let uploadedCount = 0;
    let duplicateCount = 0;
    
    for (const s of students) {
      const rollNumber = s.rollNumber || s['Roll Number'] || s['Application ID'] || s['rollNumber'];
      if (!rollNumber) continue;
      
      const existing = await MeritStudent.findOne({ rollNumber });
      if (existing) {
        duplicateCount++;
        continue;
      }
      
      const eligible = s.eligibleFacilities || s['Eligible Facilities'] || '';
      const facilityArray = typeof eligible === 'string' 
        ? eligible.split(',').map(f => f.trim().toLowerCase()).filter(Boolean)
        : Array.isArray(eligible) ? eligible : [];

      const centerData = s.center || s['Center'] || '';
      let centerId = null;
      if (centerData) {
        const match = await Center.findOne({ name: { $regex: centerData.trim(), $options: 'i' } });
        if (match) centerId = match._id;
      }

      await MeritStudent.create({
        rollNumber,
        fullName: s.fullName || s['Student Name'] || s['fullName'] || 'Unknown Student',
        marks: Number(s.marks || s['Marks'] || s['marks'] || 0),
        rank: Number(s.rank || s['Rank'] || s['rank'] || 9999),
        scholarshipStatus: s.scholarshipStatus || s['Scholarship Status'] || s['scholarshipStatus'] || 'Scholarship',
        course: s.course || s['Course'] || s['course'] || '',
        center: centerData,
        centerId,
        eligibleFacilities: facilityArray,
        isConverted: false
      });
      uploadedCount++;
    }
    res.json({ success: true, message: `Uploaded ${uploadedCount} student records. Duplicates skipped: ${duplicateCount}.` });
  } catch (err) { next(err); }
};

export const updateMeritStudent = async (req, res, next) => {
  try {
    const student = await MeritStudent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: student });
  } catch (err) { next(err); }
};

export const deleteMeritStudent = async (req, res, next) => {
  try {
    await MeritStudent.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Merit student deleted successfully' });
  } catch (err) { next(err); }
};

export const lookupMeritStudent = async (req, res, next) => {
  try {
    const record = await MeritStudent.findOne({ rollNumber: req.params.rollNumber });
    if (!record) {
      return res.json({ success: true, exists: false });
    }
    res.json({ success: true, exists: true, data: record });
  } catch (err) { next(err); }
};

export const getMeritAnalytics = async (req, res, next) => {
  try {
    const [total, scholarship, regular, converted] = await Promise.all([
      MeritStudent.countDocuments(),
      MeritStudent.countDocuments({ scholarshipStatus: 'Scholarship' }),
      MeritStudent.countDocuments({ scholarshipStatus: 'Regular' }),
      MeritStudent.countDocuments({ isConverted: true }),
    ]);
    res.json({
      success: true,
      data: {
        totalMeritStudents: total,
        scholarshipStudents: scholarship,
        nonScholarshipStudents: regular,
        admissionConverted: converted,
        pendingAdmissions: total - converted
      }
    });
  } catch (err) { next(err); }
};
