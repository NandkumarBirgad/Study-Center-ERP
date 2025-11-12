import express from "express";
import {
  getAllExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  activateExam,
} from "../controllers/exam.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all exams
router.get("/", getAllExams);

// Get exam by ID
router.get("/:id", getExamById);

// Create exam (Admin/Center Admin only)
router.post("/", authorizeRoles("ADMIN", "CENTER_ADMIN"), createExam);

// Update exam (Admin/Center Admin only)
router.put("/:id", authorizeRoles("ADMIN", "CENTER_ADMIN"), updateExam);

// Delete exam (Admin only)
router.delete("/:id", authorizeRoles("ADMIN"), deleteExam);

// Activate exam (Admin/Center Admin only)
router.patch("/:id/activate", authorizeRoles("ADMIN", "CENTER_ADMIN"), activateExam);

export default router;

