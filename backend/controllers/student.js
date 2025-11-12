import Student from "../models/Student.js";
import Transaction from "../models/Transaction.js";
import Center from "../models/Center.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { generatePRN } from "../utils/prnGenerator.js";
import { generateRSCNumber } from "../utils/rscGenerator.js";
import { resolveCenterScope, ensureCenterScope } from "../utils/accessControl.js";

// Get all students
export const getAllStudents = async (req, res) => {
  try {
    const { center, rscNumber, studentName, page = 1, limit = 10 } = req.query;
    const query = { deleted: false };

    const scope = await resolveCenterScope(req);
    if (scope.denied) {
      return res.status(scope.status || 403).json({ error: scope.reason });
    }

    if (center) query.center = center;
    if (rscNumber) query.rscNumber = new RegExp(rscNumber, "i");
    if (studentName) query.studentName = new RegExp(studentName, "i");

    if (!scope.hasFullAccess) {
      const allowedCenters = scope.centerIds;
      if (query.center) {
        if (!allowedCenters.includes(query.center.toString())) {
          return res.status(403).json({ error: "You are not authorized to access students from this center" });
        }
      } else {
        query.center = { $in: allowedCenters };
      }
    }

    const students = await Student.find(query)
      .populate("center", "centerName city state")
      .populate("hostel", "name type")
      .populate("mess", "messName status")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ admissionDate: -1 });

    const count = await Student.countDocuments(query);

    res.status(200).json({
      students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student by ID
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, deleted: false })
      .populate("center", "centerName city state")
      .populate("hostel", "name type address")
      .populate("mess", "messName addresses status");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, student.center?._id || student.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student by RSC number
export const getStudentByRSC = async (req, res) => {
  try {
    const student = await Student.findOne({
      rscNumber: req.params.rscNumber,
      deleted: false
    })
      .populate("center", "centerName city state")
      .populate("hostel", "name type")
      .populate("mess", "messName status");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, student.center?._id || student.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new student
export const createStudent = async (req, res) => {
  try {
    const studentData = req.body;

    if (!studentData.center) {
      throw new Error("Center is required to create a student");
    }

    const scopeCheck = await ensureCenterScope(req, studentData.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    // Generate unique identifiers
    studentData.rscNumber = await generateRSCNumber(studentData.center);

    if (!studentData.prn) {
      studentData.prn = await generatePRN(studentData);
    }

    const student = new Student(studentData);
    await student.save();

    const populatedStudent = await Student.findById(student._id)
      .populate("center", "centerName city state")
      .populate("hostel", "name type address")
      .populate("mess", "messName addresses status");

    res.status(201).json(populatedStudent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Public student self-registration
export const registerStudent = asyncHandler(async (req, res) => {
  const {
    studentName,
    dob,
    mobileNumber,
    aadharNumber,
    center,
    addresses = [],
    additionalDetails = {},
    admissionDate
  } = req.body;

  if (!studentName || !dob || !mobileNumber || !aadharNumber || !center) {
    return sendError(res, "studentName, dob, mobileNumber, aadharNumber, and center are required", 400);
  }

  const centerExists = await Center.findOne({ _id: center, deleted: false });
  if (!centerExists) {
    return sendError(res, "Selected center not found", 404);
  }

  // Prevent duplicate registrations using Aadhar or mobile number
  const existingStudent = await Student.findOne({
    $or: [
      { aadharNumber, deleted: false },
      { mobileNumber, deleted: false }
    ]
  });

  if (existingStudent) {
    return sendError(res, "A student with the provided identification already exists", 409);
  }

  const studentData = {
    studentName,
    dob,
    mobileNumber,
    aadharNumber,
    center,
    addresses,
    additionalDetails,
    admissionDate: admissionDate || new Date()
  };

  studentData.rscNumber = await generateRSCNumber(center);
  studentData.prn = await generatePRN(studentData);

  const student = await Student.create(studentData);
  await student.populate([
    { path: "center", select: "centerName city state" },
    { path: "hostel", select: "name type address" },
    { path: "mess", select: "messName addresses status" }
  ]);

  return sendSuccess(res, "Student registered successfully", {
    student,
    credentials: {
      rscNumber: student.rscNumber,
      prn: student.prn,
      loginInstruction: "Use your RSC number and date of birth to log in."
    }
  }, 201);
});

// Update student
export const updateStudent = async (req, res) => {
  try {
    const existingStudent = await Student.findOne({ _id: req.params.id, deleted: false });

    if (!existingStudent) {
      return res.status(404).json({ error: "Student not found" });
    }

    const targetCenterId = req.body.center || existingStudent.center;
    const scopeCheck = await ensureCenterScope(req, targetCenterId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      req.body,
      { new: true, runValidators: true }
    )
      .populate("center", "centerName city state")
      .populate("hostel", "name type address")
      .populate("mess", "messName addresses status");

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete student (soft delete)
export const deleteStudent = async (req, res) => {
  try {
    const existingStudent = await Student.findById(req.params.id).select("center deleted");
    if (!existingStudent || existingStudent.deleted) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, existingStudent.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get students by center
export const getStudentsByCenter = async (req, res) => {
  try {
    const scopeCheck = await ensureCenterScope(req, req.params.centerId);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    const students = await Student.find({ center: req.params.centerId, deleted: false })
      .populate("center", "centerName city state")
      .populate("hostel", "name type")
      .populate("mess", "messName status")
      .sort({ admissionDate: -1 });

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add address to student
export const addAddress = async (req, res) => {
  try {
    const { addressType, addressLine } = req.body;

    const student = await Student.findOne({ _id: req.params.id, deleted: false });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, student.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    student.addresses.push({ addressType, addressLine });
    await student.save();

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Remove address from student
export const removeAddress = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, deleted: false });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, student.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    student.addresses.id(req.params.addressId).remove();
    await student.save();

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get student details with all related data
export const getStudentDetails = async (req, res) => {
  try {
    const studentId = req.params.id;
    
    // Get student info
    const student = await Student.findOne({ _id: studentId, deleted: false })
      .populate("center", "centerName city state")
      .populate("hostel", "name type address capacity occupancy")
      .populate("mess", "messName addresses status");
    
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const scopeCheck = await ensureCenterScope(req, student.center?._id || student.center);
    if (!scopeCheck.allowed) {
      return res.status(scopeCheck.status || 403).json({ error: scopeCheck.reason });
    }

    // Get related transactions
    const transactions = await Transaction.find({ 
      admission: studentId, 
      deleted: false 
    })
      .populate('center', 'centerName city state')
      .sort({ date: -1 })
      .limit(50);

    const transactionCount = await Transaction.countDocuments({ 
      admission: studentId, 
      deleted: false 
    });

    res.status(200).json({
      student,
      statistics: {
        transactions: transactionCount
      },
      data: {
        transactions
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};
