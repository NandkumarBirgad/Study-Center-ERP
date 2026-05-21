import MessUsage from '../models/MessUsage.js';
import Student from '../models/Student.js';

// Get mess usage logs
export const getMessLogs = async (req, res, next) => {
  try {
    const { centerId, date, studentId } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (studentId) filter.studentId = studentId;
    if (date) {
      const d = new Date(date);
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      filter.date = { $gte: start, $lte: end };
    }

    const logs = await MessUsage.find(filter)
      .populate('studentId', 'fullName applicationId rfidCardNo')
      .populate('centerId', 'name')
      .sort({ date: -1 });

    res.json({ success: true, data: logs });
  } catch (error) { next(error); }
};

// Get daily mess summary
export const getDailySummary = async (req, res, next) => {
  try {
    const { centerId, date } = req.query;
    const d = date ? new Date(date) : new Date();
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));

    const filter = { date: { $gte: start, $lte: end } };
    if (centerId) filter.centerId = centerId;

    const logs = await MessUsage.find(filter);

    let breakfast = 0, lunch = 0, dinner = 0;
    logs.forEach(log => {
      log.scans.forEach(scan => {
        if (scan.mealType === 'Breakfast') breakfast++;
        else if (scan.mealType === 'Lunch') lunch++;
        else if (scan.mealType === 'Dinner') dinner++;
      });
    });

    res.json({
      success: true,
      data: {
        date: new Date(date || new Date()).toLocaleDateString(),
        totalStudents: logs.length,
        meals: { breakfast, lunch, dinner },
        totalMeals: breakfast + lunch + dinner
      }
    });
  } catch (error) { next(error); }
};
