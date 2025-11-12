import ExamRegistration from "../models/ExamRegistration.js";
import Exam from "../models/Exam.js";
import Student from "../models/Student.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { resolveCenterScope } from "../utils/accessControl.js";

const getTargetStudent = async ({ req, studentIdFromBody }) => {
  if (req.user?.type === "student") {
    const student = await Student.findOne({ _id: req.user.id, deleted: false })
      .select("center")
      .populate("center", "centerName city state");
    if (!student) {
      return { error: { message: "Student profile not found", status: 404 } };
    }
    if (!student.center) {
      return {
        error: { message: "Student is not assigned to a center", status: 400 },
      };
    }
    return { student };
  }

  if (!studentIdFromBody) {
    return {
      error: { message: "studentId is required", status: 400 },
    };
  }

  const student = await Student.findOne({
    _id: studentIdFromBody,
    deleted: false,
  })
    .select("center studentName rscNumber")
    .populate("center", "centerName city state");

  if (!student) {
    return { error: { message: "Student not found", status: 404 } };
  }

  if (!student.center) {
    return {
      error: { message: "Student is not assigned to a center", status: 400 },
    };
  }

  return { student };
};

export const registerForExam = asyncHandler(async (req, res) => {
  const { examId, studentId: bodyStudentId, notes } = req.body;

  if (!examId) {
    return sendError(res, "examId is required", 400);
  }

  const { student, error } = await getTargetStudent({
    req,
    studentIdFromBody: bodyStudentId,
  });

  if (error) {
    return sendError(res, error.message, error.status || 400);
  }

  const scope = await resolveCenterScope(req, { allowStudent: true });
  if (scope.denied) {
    return sendError(res, scope.reason, scope.status || 403);
  }

  if (!scope.hasFullAccess && !scope.centerIds.includes(student.center._id.toString())) {
    return sendError(res, "You are not authorized to register this student", 403);
  }

  const exam = await Exam.findOne({
    _id: examId,
    deleted: false,
    centers: student.center._id,
  }).select("status examName examDate centers");

  if (!exam) {
    return sendError(res, "Exam not available for the student's center", 404);
  }

  if (exam.status === "CANCELLED") {
    return sendError(res, "You cannot register for a cancelled exam", 400);
  }

  const registration = await ExamRegistration.findOneAndUpdate(
    { exam: examId, student: student._id },
    {
      center: student.center._id,
      status: "REGISTERED",
      registeredAt: new Date(),
      cancelledAt: null,
      notes: notes?.trim() || undefined,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  )
    .populate("exam", "examName examDate examType status centers")
    .populate("student", "studentName rscNumber mobileNumber")
    .populate("center", "centerName city state");

  return sendSuccess(res, "Exam registration successful", { registration }, 201);
});

export const getRegistrations = asyncHandler(async (req, res) => {
  const { studentId } = req.query;
  const scope = await resolveCenterScope(req, { allowStudent: true });

  if (scope.denied) {
    return sendError(res, scope.reason, scope.status || 403);
  }

  const query = { status: "REGISTERED" };

  if (req.user?.type === "student") {
    query.student = req.user.id;
  } else if (studentId) {
    const student = await Student.findOne({ _id: studentId, deleted: false }).select(
      "center"
    );
    if (!student) {
      return sendError(res, "Student not found", 404);
    }
    if (!scope.hasFullAccess && !scope.centerIds.includes(student.center?.toString())) {
      return sendError(res, "You are not authorized to view these registrations", 403);
    }
    query.student = studentId;
  } else if (!scope.hasFullAccess) {
    query.center = { $in: scope.centerIds };
  }

  const registrations = await ExamRegistration.find(query)
    .populate("exam", "examName examDate examType status centers")
    .populate("student", "studentName rscNumber mobileNumber")
    .populate("center", "centerName city state")
    .sort({ registeredAt: -1 });

  return sendSuccess(res, "Registrations fetched successfully", { registrations });
});

export const cancelRegistration = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const registration = await ExamRegistration.findOne({
    _id: id,
    status: "REGISTERED",
  });

  if (!registration) {
    return sendError(res, "Registration not found", 404);
  }

  const scope = await resolveCenterScope(req, { allowStudent: true });

  if (scope.denied) {
    return sendError(res, scope.reason, scope.status || 403);
  }

  if (req.user?.type === "student" && registration.student?.toString() !== req.user.id) {
    return sendError(res, "You are not authorized to cancel this registration", 403);
  }

  if (!scope.hasFullAccess && !scope.centerIds.includes(registration.center.toString())) {
    return sendError(res, "You are not authorized to cancel this registration", 403);
  }

  registration.status = "CANCELLED";
  registration.cancelledAt = new Date();
  await registration.save();

  return sendSuccess(res, "Registration cancelled successfully", {
    registration,
  });
});

export const getMyRegistrations = asyncHandler(async (req, res) => {
  if (req.user?.type !== "student") {
    return sendError(res, "Only students can access this endpoint", 403);
  }

  const registrations = await ExamRegistration.find({
    student: req.user.id,
    status: "REGISTERED",
  })
    .populate("exam", "examName examDate examType status centers description")
    .populate("center", "centerName city state")
    .sort({ exam: 1, registeredAt: -1 });

  return sendSuccess(res, "Your registrations fetched successfully", { registrations });
});

