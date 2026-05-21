import Scholarship from '../models/Scholarship.js';
import Student from '../models/Student.js';

// Get all scholarship records
export const getScholarships = async (req, res, next) => {
  try {
    const { centerId, year } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (year) filter.examYear = year;
    const records = await Scholarship.find(filter).sort({ rank: 1 });
    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};

// Upload / Bulk insert merit list
export const uploadMeritList = async (req, res, next) => {
  try {
    const { students, examYear, centerId } = req.body;
    // students = [{ applicationId, fullName, rank, marks, discountPercent }]
    if (!students || !Array.isArray(students)) {
      return res.status(400).json({ success: false, error: 'students array is required' });
    }

    const results = [];
    for (const s of students) {
      const record = await Scholarship.findOneAndUpdate(
        { applicationId: s.applicationId },
        { ...s, examYear, centerId },
        { upsert: true, new: true }
      );
      results.push(record);
    }

    res.status(201).json({ success: true, message: `${results.length} records uploaded`, data: results });
  } catch (error) { next(error); }
};

// Verify if a student is eligible for scholarship
export const verifyEligibility = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const record = await Scholarship.findOne({ applicationId });
    if (!record) {
      return res.json({ success: true, eligible: false, message: 'Not found in merit list. Regular admission.' });
    }
    res.json({
      success: true,
      eligible: true,
      data: record,
      message: `Scholarship student. Rank: ${record.rank}. Discount: ${record.discountPercent}%`
    });
  } catch (error) { next(error); }
};

// Get scholarship stats
export const getStats = async (req, res, next) => {
  try {
    const total = await Scholarship.countDocuments();
    const byYear = await Scholarship.aggregate([
      { $group: { _id: '$examYear', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);
    res.json({ success: true, data: { total, byYear } });
  } catch (error) { next(error); }
};
