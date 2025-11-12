import Exam from "../models/Exam.js";
import Center from "../models/Center.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { resolveCenterScope } from "../utils/accessControl.js";

// Get all exams
export const getAllExams = asyncHandler(async (req, res) => {
  const { status, examType } = req.query;
  const query = { deleted: false };

  const access = await resolveCenterScope(req, { allowStudent: true });

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  if (!access.hasFullAccess) {
    query.centers = { $in: access.centerIds };
  }

  if (status) query.status = status;
  if (examType) query.examType = examType;

  const exams = await Exam.find(query)
    .populate("centers", "centerName city state")
    .sort({ examDate: -1 });

  return sendSuccess(res, "Exams fetched successfully", { exams });
});

// Get exam by ID
export const getExamById = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, deleted: false })
    .populate("centers", "centerName city state");

  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  const access = await resolveCenterScope(req, { allowStudent: true });

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  if (
    !access.hasFullAccess &&
    !exam.centers.some((center) => access.centerIds.includes(center._id.toString()))
  ) {
    return sendError(res, "You are not authorized to view this exam", 403);
  }

  return sendSuccess(res, "Exam fetched successfully", { exam });
});

// Create exam
export const createExam = asyncHandler(async (req, res) => {
  const { examName, examDate, examType, description, centers } = req.body;

  if (!examName || !examDate || !examType) {
    return sendError(res, "Exam name, date, and type are required");
  }

  const access = await resolveCenterScope(req);
  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  let centerIds = Array.isArray(centers) ? centers.map((c) => c.toString()) : [];

  if (!access.hasFullAccess) {
    if (centerIds.length === 0) {
      centerIds = access.centerIds;
    } else {
      const unauthorized = centerIds.some((centerId) => !access.centerIds.includes(centerId));
      if (unauthorized) {
        return sendError(
          res,
          "You are not authorized to schedule exams for one or more selected centers",
          403
        );
      }
    }
  }

  if (centerIds.length > 0) {
    const existingCenters = await Center.countDocuments({
      _id: { $in: centerIds },
      deleted: false,
    });

    if (existingCenters !== centerIds.length) {
      return sendError(res, "One or more selected centers do not exist", 400);
    }
  }

  const exam = await Exam.create({
    examName,
    examDate,
    examType,
    description,
    centers: centerIds,
    status: "DRAFT",
  });

  await exam.populate("centers", "centerName city state");

  return sendSuccess(res, "Exam created successfully", { exam }, 201);
});

// Update exam
export const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, deleted: false });

  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  const access = await resolveCenterScope(req);
  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  if (!access.hasFullAccess) {
    const incomingCenters =
      Array.isArray(req.body.centers) && req.body.centers.length > 0
        ? req.body.centers.map((c) => c.toString())
        : exam.centers.map((c) => c.toString());

    const unauthorized = incomingCenters.some(
      (centerId) => !access.centerIds.includes(centerId)
    );

    if (unauthorized) {
      return sendError(res, "You are not authorized to modify exams for this center", 403);
    }
  }

  Object.assign(exam, req.body);
  await exam.save();
  await exam.populate("centers", "centerName city state");

  return sendSuccess(res, "Exam updated successfully", { exam });
});

// Delete exam (soft delete)
export const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, deleted: false });

  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  exam.deleted = true;
  await exam.save();

  return sendSuccess(res, "Exam deleted successfully");
});

// Activate exam
export const activateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ _id: req.params.id, deleted: false });

  if (!exam) {
    return sendError(res, "Exam not found", 404);
  }

  const access = await resolveCenterScope(req);
  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  if (
    !access.hasFullAccess &&
    !exam.centers.some((centerId) => access.centerIds.includes(centerId.toString()))
  ) {
    return sendError(res, "You are not authorized to activate this exam", 403);
  }

  exam.status = "ACTIVE";
  await exam.save();

  return sendSuccess(res, "Exam activated successfully", { exam });
});

