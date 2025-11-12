import MeritList from "../models/MeritList.js";
import ExamMarks from "../models/ExamMarks.js";
import Exam from "../models/Exam.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";

// Generate merit list
export const generateMeritList = asyncHandler(async (req, res) => {
  const { examId, centerId, topN } = req.body;

  if (!examId || !centerId || !topN) {
    return sendError(res, "Exam ID, Center ID, and Top N are required", 400);
  }

  const exam = await Exam.findOne({ _id: examId, deleted: false });
  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  // Check if merit list already exists
  let meritList = await MeritList.findOne({ exam: examId, center: centerId, deleted: false });

  // Get top N students by marks
  const marks = await ExamMarks.find({ exam: examId, center: centerId, deleted: false })
    .populate("student", "rscNumber studentName mobileNumber")
    .sort({ marks: -1 })
    .limit(parseInt(topN));

  // Calculate ranks
  let currentRank = 1;
  let previousMarks = null;
  let rankCounter = 1;

  const studentsWithRank = marks.map((mark) => {
    if (previousMarks !== null && mark.marks < previousMarks) {
      currentRank = rankCounter;
    }
    const rank = currentRank;
    previousMarks = mark.marks;
    rankCounter++;
    return {
      student: mark.student._id,
      rank,
      marks: mark.marks,
    };
  });

  if (meritList) {
    // Update existing merit list
    meritList.topN = parseInt(topN);
    meritList.students = studentsWithRank;
    meritList.generatedAt = new Date();
    meritList.generatedBy = req.user?.id;
    await meritList.save();
  } else {
    // Create new merit list
    meritList = await MeritList.create({
      exam: examId,
      center: centerId,
      topN: parseInt(topN),
      students: studentsWithRank,
      generatedBy: req.user?.id,
    });
  }

  await meritList.populate([
    { path: "students.student", select: "rscNumber studentName mobileNumber" },
    { path: "exam", select: "examName examDate examType" },
    { path: "center", select: "centerName city state" },
  ]);

  return sendSuccess(res, "Merit list generated successfully", { meritList });
});

// Get merit list
export const getMeritList = asyncHandler(async (req, res) => {
  const { examId, centerId } = req.query;

  if (!examId || !centerId) {
    return sendError(res, "Exam ID and Center ID are required", 400);
  }

  const meritList = await MeritList.findOne({ exam: examId, center: centerId, deleted: false })
    .populate("students.student", "rscNumber studentName mobileNumber")
    .populate("exam", "examName examDate examType")
    .populate("center", "centerName city state")
    .populate("generatedBy", "firstName lastName email");

  if (!meritList) {
    return sendError(res, "Merit list not found", 404);
  }

  return sendSuccess(res, "Merit list fetched successfully", { meritList });
});

// Get all merit lists
export const getAllMeritLists = asyncHandler(async (req, res) => {
  const { examId, centerId } = req.query;
  const query = { deleted: false };

  if (examId) query.exam = examId;
  if (centerId) query.center = centerId;

  const meritLists = await MeritList.find(query)
    .populate("exam", "examName examDate examType")
    .populate("center", "centerName city state")
    .sort({ generatedAt: -1 });

  return sendSuccess(res, "Merit lists fetched successfully", { meritLists });
});

