import Student from '../models/Student.js';
import Scholarship from '../models/Scholarship.js';
import Facility from '../models/Facility.js';
import FeePayment from '../models/FeePayment.js';
import Center from '../models/Center.js';
import HostelRoom from '../models/HostelRoom.js';

// 1. Verify if student is a scholarship student
export const verifyScholarship = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    
    const scholarship = await Scholarship.findOne({ applicationId });
    
    if (scholarship) {
      return res.status(200).json({
        success: true,
        isScholarship: true,
        data: scholarship
      });
    }

    return res.status(200).json({
      success: true,
      isScholarship: false,
      message: 'Regular admission. No scholarship found.'
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get available facilities and fees for a center
export const getFacilities = async (req, res, next) => {
  try {
    const { centerId } = req.params;
    const facilities = await Facility.find({ centerId, isActive: true });
    
    res.status(200).json({
      success: true,
      data: facilities
    });
  } catch (error) {
    next(error);
  }
};

// 3. Calculate Fees
export const calculateFees = async (req, res, next) => {
  try {
    const { centerId, applicationId, selectedFacilities } = req.body;
    // selectedFacilities is an object like { hostel: true, mess: true, library: false }

    const facilities = await Facility.find({ centerId, isActive: true });
    
    let scholarship = null;
    if (applicationId) {
      scholarship = await Scholarship.findOne({ applicationId });
    }

    let totalMonthlyFee = 0;
    const feeBreakdown = {};

    for (const [key, isSelected] of Object.entries(selectedFacilities)) {
      if (isSelected) {
        // Find matching facility in DB (case insensitive match on name like 'Hostel', 'Mess')
        const facility = facilities.find(f => f.name.toLowerCase() === key.toLowerCase());
        if (facility) {
          let fee = facility.monthlyFee;
          
          // Apply scholarship discounts
          if (scholarship) {
            if (key.toLowerCase() === 'hostel') {
              fee = fee - (fee * ((scholarship.discountPercentage || 0) / 100));
            } else if (key.toLowerCase() === 'mess' && scholarship.messFree) {
              fee = 0;
            } else if (key.toLowerCase() === 'library' && scholarship.libraryFree) {
              fee = 0;
            }
          }
          
          feeBreakdown[key] = fee;
          totalMonthlyFee += fee;
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalMonthlyFee,
        feeBreakdown,
        isScholarshipApplied: !!scholarship
      }
    });
  } catch (error) {
    next(error);
  }
};

// 4. Submit Admission
export const submitAdmission = async (req, res, next) => {
  try {
    const { 
      applicationId, fullName, mobile, parentMobile, address, aadhaar, course, centerId,
      scholarshipStatus: formScholarshipStatus, dob, percentage, localAddress, hobbies,
      qualifyExams, targetedPost, aimOfLife,
      selectedFacilities, amountPaid, monthsPaid, paymentMode, transactionId 
    } = req.body;

    if (!applicationId || !fullName || !mobile || !centerId) {
       return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Check if student already exists
    let student = await Student.findOne({ applicationId });
    if (student) {
      return res.status(400).json({ success: false, error: 'Student already admitted with this Application ID.' });
    }

    // Determine Scholarship Status
    let scholarshipStatus = formScholarshipStatus || 'Regular';
    const scholarship = await Scholarship.findOne({ applicationId });
    if (scholarship) scholarshipStatus = 'Scholarship';

    // Calculate Validity
    const validityStart = new Date();
    const validityEnd = new Date();
    validityEnd.setMonth(validityEnd.getMonth() + (monthsPaid || 1));

    // Generate unique PRN — PRN-YYYY-XXXXXX (e.g. PRN-2026-482910)
    const year = new Date().getFullYear();
    const randomPart = Math.floor(100000 + Math.random() * 900000);
    const prn = `PRN-${year}-${randomPart}`;

    // Generate pseudo-random RFID
    const rfidCardNo = `RFID-${Date.now().toString().slice(-6)}`;

    // Create Student
    student = await Student.create({
      applicationId,
      prn,
      fullName,
      mobile,
      parentMobile,
      address,
      aadhaar,
      course,
      centerId,
      scholarshipStatus,
      dob,
      percentage,
      localAddress,
      hobbies,
      qualifyExams,
      targetedPost,
      aimOfLife,
      rfidCardNo,
      validityStart,
      validityEnd,
      isActive: true,
      facilities: selectedFacilities || {}
    });

    // Link scholarship to student if applicable
    if (scholarship) {
      scholarship.studentId = student._id;
      await scholarship.save();
    }

    // Record Fee Payment
    if (amountPaid > 0) {
      await FeePayment.create({
        studentId: student._id,
        centerId,
        amountPaid,
        paymentMode: paymentMode || 'Cash',
        transactionId,
        monthsPaid: monthsPaid || 1,
        validityExtendedTo: validityEnd,
        remarks: 'Initial Admission Payment'
      });
    }

    // ✅ AUTO HOSTEL ALLOCATION — if student opted for hostel
    let hostelInfo = null;
    if (selectedFacilities?.hostel) {
      try {
        // Determine room type from student name heuristic (default Boys; can be passed from form later)
        const roomType = req.body.roomType || 'Boys';

        // Find an available room in the same center with empty beds
        const availableRoom = await HostelRoom.findOne({
          centerId,
          roomType,
          $expr: { $lt: ['$occupiedBeds', '$totalBeds'] }
        });

        if (availableRoom) {
          // Find first empty bed slot
          const occupiedBedNumbers = availableRoom.allocations.map(a => a.bedNumber);
          let assignedBed = null;
          for (let i = 1; i <= availableRoom.totalBeds; i++) {
            const bedId = `B${i}`;
            if (!occupiedBedNumbers.includes(bedId)) {
              assignedBed = bedId;
              break;
            }
          }

          if (assignedBed) {
            availableRoom.allocations.push({ bedNumber: assignedBed, studentId: student._id });
            availableRoom.occupiedBeds += 1;
            await availableRoom.save();
            hostelInfo = {
              roomNumber: availableRoom.roomNumber,
              bedNumber: assignedBed,
              roomType: availableRoom.roomType,
            };
          }
        }
        // If no room available — student remains in pending state (admin can allocate manually)
      } catch (hostelErr) {
        console.error('Auto hostel allocation failed:', hostelErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Admission successful',
      data: {
        student,
        rfidCardNo,
        validityEnd,
        hostelInfo,
      }
    });
  } catch (error) {
    next(error);
  }
};
