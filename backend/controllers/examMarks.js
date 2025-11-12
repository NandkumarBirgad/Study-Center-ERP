import ExamMarks from "../models/ExamMarks.js";
import Exam from "../models/Exam.js";
import Student from "../models/Student.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";

// Upload marks (single or bulk)
export const uploadMarks = asyncHandler(async (req, res) => {
  const { examId, marksData } = req.body;

  if (!examId || !marksData || !Array.isArray(marksData)) {
    return sendError(res, "Exam ID and marks data array are required");
  }

  const exam = await Exam.findOne({ _id: examId, deleted: false });
  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  const results = [];
  const errors = [];

  for (const markEntry of marksData) {
    try {
      const { rscNumber, marks, totalMarks = 100 } = markEntry;

      if (!rscNumber || marks === undefined) {
        errors.push({ rscNumber: rscNumber || "N/A", error: "Missing RSC number or marks" });
        continue;
      }

      const student = await Student.findOne({ rscNumber, deleted: false });
      if (!student) {
        errors.push({ rscNumber, error: "Student not found" });
        continue;
      }

      // Update or create marks
      const examMark = await ExamMarks.findOneAndUpdate(
        { exam: examId, student: student._id, deleted: false },
        {
          exam: examId,
          student: student._id,
          center: student.center,
          marks,
          totalMarks,
          uploadedBy: req.user?.id,
        },
        { upsert: true, new: true }
      );

      results.push(examMark);
    } catch (error) {
      errors.push({ rscNumber: markEntry.rscNumber || "N/A", error: error.message });
    }
  }

  return sendSuccess(res, "Marks uploaded successfully", {
    uploaded: results.length,
    errors: errors.length,
    results,
    errors,
  });
});

// Get marks by exam
export const getMarksByExam = asyncHandler(async (req, res) => {
  const { examId } = req.params;
  const { centerId, sortBy = "marks" } = req.query;

  const query = { exam: examId, deleted: false };
  if (centerId) query.center = centerId;

  const marks = await ExamMarks.find(query)
    .populate("student", "rscNumber studentName mobileNumber")
    .populate("center", "centerName city state")
    .populate("exam", "examName examDate examType")
    .sort({ [sortBy]: -1 });

  return sendSuccess(res, "Marks fetched successfully", { marks });
});

// Get marks by student
export const getMarksByStudent = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  const marks = await ExamMarks.find({ student: studentId, deleted: false })
    .populate("exam", "examName examDate examType")
    .populate("center", "centerName city state")
    .sort({ createdAt: -1 });

  return sendSuccess(res, "Student marks fetched successfully", { marks });
});

// Calculate ranks for an exam
export const calculateRanks = asyncHandler(async (req, res) => {
  const { examId } = req.params;
  const { centerId } = req.query;

  const query = { exam: examId, deleted: false };
  if (centerId) query.center = centerId;

  const marks = await ExamMarks.find(query)
    .populate("student", "rscNumber studentName")
    .sort({ marks: -1 });

  // Assign ranks
  let currentRank = 1;
  let previousMarks = null;
  let rankCounter = 1;

  for (const mark of marks) {
    if (previousMarks !== null && mark.marks < previousMarks) {
      currentRank = rankCounter;
    }
    mark.rank = currentRank;
    await mark.save();
    previousMarks = mark.marks;
    rankCounter++;
  }

  return sendSuccess(res, "Ranks calculated successfully", { marks });
});

