import Allocation from "../models/Allocation.js";
import Student from "../models/Student.js";
import Hostel from "../models/Hostel.js";
import Mess from "../models/Mess.js";
import Exam from "../models/Exam.js";
import ExamMarks from "../models/ExamMarks.js";
import MeritList from "../models/MeritList.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";

// Automated allocation algorithm
export const automatedAllocation = asyncHandler(async (req, res) => {
  const { examId, centerId, topN, gender } = req.body;

  if (!examId || !centerId || !topN) {
    return sendError(res, "Exam ID, Center ID, and Top N are required");
  }

  const exam = await Exam.findOne({
    _id: examId,
    deleted: false,
    centers: centerId,
  });

  if (!exam) {
    return sendError(res, "Exam not found for the selected center", 404);
  }

  // Get merit list or calculate ranks
  let meritList = await MeritList.findOne({ exam: examId, center: centerId, deleted: false });

  if (!meritList) {
    // Calculate ranks first
    const marks = await ExamMarks.find({ exam: examId, center: centerId, deleted: false })
      .populate("student", "rscNumber studentName dob")
      .sort({ marks: -1 })
      .limit(parseInt(topN));

    // Create merit list
    meritList = await MeritList.create({
      exam: examId,
      center: centerId,
      topN: parseInt(topN),
      students: marks.map((m, index) => ({
        student: m.student._id,
        rank: index + 1,
        marks: m.marks,
      })),
      generatedBy: req.user?.id,
    });
  }

  // Get top N students
  const topStudents = meritList.students.slice(0, parseInt(topN));

  // Get available hostels and messes
  const hostelQuery = { center: centerId, deleted: false };
  if (gender) {
    const genderMap = { MALE: "Boys", FEMALE: "Girls" };
    hostelQuery.type = genderMap[gender] || "Other";
  }

  const hostels = await Hostel.find(hostelQuery);
  const messes = await Mess.find({ center: centerId, deleted: false, status: "ACTIVE" });

  const allocations = [];
  const errors = [];

  for (const meritEntry of topStudents) {
    try {
      const student = await Student.findById(meritEntry.student).populate("center");
      if (!student) continue;

      if (student.center?._id?.toString() !== centerId.toString()) {
        errors.push({
          student: meritEntry.student,
          error: "Student is not associated with the selected center",
        });
        continue;
      }

      // Find available hostel
      let allocatedHostel = null;
      for (const hostel of hostels) {
        if (hostel.occupancy < hostel.capacity) {
          allocatedHostel = hostel;
          break;
        }
      }

      // Find available mess
      let allocatedMess = null;
      if (allocatedHostel) {
        // Try to find mess linked to hostel
        allocatedMess = messes.find((m) => m.hostel?.toString() === allocatedHostel._id.toString());
      }
      if (!allocatedMess && messes.length > 0) {
        allocatedMess = messes[0]; // Fallback to first available
      }

      // Create or update allocation
      const allocation = await Allocation.findOneAndUpdate(
        { student: student._id, deleted: false },
        {
          exam: examId,
          center: centerId,
          hostel: allocatedHostel?._id || null,
          mess: allocatedMess?._id || null,
          allocationType: "AUTOMATED",
          status: allocatedHostel ? "ALLOCATED" : "PENDING",
          allocatedBy: req.user?.id,
        },
        { upsert: true, new: true }
      );

      // Update student's allocated hostel and mess
      await Student.findByIdAndUpdate(student._id, {
        hostel: allocatedHostel?._id || null,
        mess: allocatedMess?._id || null
      });

      // Update hostel occupancy
      if (allocatedHostel && allocation.status === "ALLOCATED") {
        allocatedHostel.occupancy += 1;
        await allocatedHostel.save();
      }

      allocations.push(allocation);
    } catch (error) {
      errors.push({ student: meritEntry.student, error: error.message });
    }
  }

  return sendSuccess(res, "Allocation completed", {
    allocated: allocations.length,
    errors: errors.length,
    allocations,
    errors,
  });
});

// Manual allocation
export const manualAllocation = asyncHandler(async (req, res) => {
  const { studentId, examId, hostelId, messId, roomNumber, remarks } = req.body;

  if (!studentId || !examId) {
    return sendError(res, "Student ID and Exam ID are required");
  }

  const student = await Student.findOne({ _id: studentId, deleted: false }).select(
    "center hostel mess"
  );
  if (!student) {
    return sendError(res, "Student not found", 404);
  }

  if (!student.center) {
    return sendError(res, "Student is not assigned to a center", 400);
  }

  const centerId = student.center.toString();

  const exam = await Exam.findOne({
    _id: examId,
    deleted: false,
    centers: centerId,
  });

  if (!exam) {
    return sendError(res, "Exam not found for the student's center", 404);
  }

  let validatedHostel = null;
  let validatedMess = null;

  // Validate hostel if provided
  if (hostelId) {
    const hostel = await Hostel.findOne({ _id: hostelId, deleted: false }).select(
      "center occupancy capacity"
    );
    if (!hostel) {
      return sendError(res, "Hostel not found", 404);
    }
    if (hostel.center?.toString() !== centerId) {
      return sendError(res, "Hostel belongs to a different center", 403);
    }
    if (hostel.occupancy >= hostel.capacity) {
      return sendError(res, "Hostel is at full capacity");
    }
    validatedHostel = hostel;
  }

  // Validate mess if provided
  if (messId) {
    const mess = await Mess.findOne({ _id: messId, deleted: false }).select("center");
    if (!mess) {
      return sendError(res, "Mess not found", 404);
    }
    if (mess.center?.toString() !== centerId) {
      return sendError(res, "Mess belongs to a different center", 403);
    }
    validatedMess = mess;
  }

  const allocation = await Allocation.findOneAndUpdate(
    { student: studentId, deleted: false },
    {
      exam: examId,
      center: student.center,
      hostel: hostelId || null,
      mess: messId || null,
      roomNumber: roomNumber || null,
      allocationType: "MANUAL",
      status: hostelId ? "ALLOCATED" : "PENDING",
      remarks,
      allocatedBy: req.user?.id,
    },
    { upsert: true, new: true }
  );

  // Update student's allocated hostel and mess
  await Student.findByIdAndUpdate(studentId, {
    hostel: hostelId || null,
    mess: messId || null
  });

  // Update hostel occupancy
  if (validatedHostel) {
    validatedHostel.occupancy += 1;
    await validatedHostel.save();
  }

  await allocation.populate([
    { path: "student", select: "rscNumber studentName mobileNumber" },
    { path: "hostel", select: "name type address" },
    { path: "mess", select: "messName addresses" },
    { path: "center", select: "centerName city state" },
  ]);

  return sendSuccess(res, "Allocation updated successfully", { allocation });
});

// Get allocations
export const getAllocations = asyncHandler(async (req, res) => {
  const { examId, centerId, status, studentId } = req.query;
  const query = { deleted: false };

  if (examId) query.exam = examId;
  if (centerId) query.center = centerId;
  if (status) query.status = status;
  if (studentId) query.student = studentId;

  const allocations = await Allocation.find(query)
    .populate("student", "rscNumber studentName mobileNumber")
    .populate("hostel", "name type address capacity occupancy")
    .populate("mess", "messName addresses monthlyFee")
    .populate("center", "centerName city state")
    .populate("exam", "examName examDate")
    .sort({ createdAt: -1 });

  return sendSuccess(res, "Allocations fetched successfully", { allocations });
});

// Get allocation by student
export const getAllocationByStudent = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  const allocation = await Allocation.findOne({ student: studentId, deleted: false })
    .populate("student", "rscNumber studentName mobileNumber dob")
    .populate("hostel", "name type address capacity occupancy")
    .populate("mess", "messName addresses monthlyFee status")
    .populate("center", "centerName city state")
    .populate("exam", "examName examDate examType");

  if (!allocation) {
    return sendError(res, "Allocation not found", 404);
  }

  return sendSuccess(res, "Allocation fetched successfully", { allocation });
});

