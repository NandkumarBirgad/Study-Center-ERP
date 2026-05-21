import Student from '../models/Student.js';
import AccessLog from '../models/AccessLog.js';
import MessUsage from '../models/MessUsage.js';

export const scanRFID = async (req, res, next) => {
  try {
    const { rfidNumber, facilityType } = req.body;

    // Find student
    const student = await Student.findOne({ rfidCardNo: rfidNumber }).populate('centerId');
    if (!student) {
      return res.status(404).json({ success: false, error: 'Invalid RFID Card' });
    }

    const today = new Date();
    
    // 1. Check if facility was opted
    const opted = facilityType === 'Mess' ? student.facilities.mess : 
                  facilityType === 'Library' ? student.facilities.library : 
                  facilityType === 'Hostel' ? student.facilities.hostel : false;

    if (!opted) {
      await AccessLog.create({
        studentId: student._id, centerId: student.centerId, facilityType,
        status: 'Denied', reason: 'Facility Not Opted'
      });
      return res.status(403).json({ success: false, error: `Access Denied: Student did not opt for ${facilityType}` });
    }

    // 2. Check Validity
    if (new Date(student.validityEnd) < today) {
      await AccessLog.create({
        studentId: student._id, centerId: student.centerId, facilityType,
        status: 'Denied', reason: 'Validity Expired'
      });
      return res.status(403).json({ 
        success: false, 
        error: `Access Denied: Monthly Validity Expired on ${new Date(student.validityEnd).toLocaleDateString()}` 
      });
    }

    // 3. Grant Access & Log
    await AccessLog.create({
      studentId: student._id, centerId: student.centerId, facilityType,
      status: 'Granted', reason: 'Valid Access'
    });

    // If Mess, log the specific meal usage
    if (facilityType === 'Mess') {
      const currentHour = today.getHours();
      let mealType = 'Dinner';
      if (currentHour >= 6 && currentHour <= 11) mealType = 'Breakfast';
      else if (currentHour > 11 && currentHour <= 16) mealType = 'Lunch';

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      let usage = await MessUsage.findOne({ studentId: student._id, date: { $gte: startOfDay } });
      if (!usage) {
        usage = new MessUsage({ studentId: student._id, centerId: student.centerId, date: startOfDay, scans: [] });
      }
      usage.scans.push({ time: today, mealType });
      await usage.save();
    }

    res.status(200).json({
      success: true,
      message: `Access Granted to ${facilityType}`,
      data: {
        studentName: student.fullName,
        prn: student.applicationId,
        validityEnd: student.validityEnd
      }
    });

  } catch (error) {
    next(error);
  }
};

export const getRecentLogs = async (req, res, next) => {
  try {
    const { centerId, facilityType } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (facilityType) filter.facilityType = facilityType;

    const logs = await AccessLog.find(filter)
      .populate('studentId', 'fullName applicationId prn rfidCardNo')
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
