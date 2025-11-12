import express from "express";
import {
  uploadMarks,
  getMarksByExam,
  getMarksByStudent,
  calculateRanks,
} from "../controllers/examMarks.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Upload marks (Admin/Staff/Accountant)
router.post("/upload", authorizeRoles("ADMIN", "STAFF", "ACCOUNTANT", "CENTER_ADMIN"), uploadMarks);

// Get marks by exam
router.get("/exam/:examId", getMarksByExam);

// Get marks by student
router.get("/student/:studentId", getMarksByStudent);

// Calculate ranks
router.post("/calculate-ranks/:examId", authorizeRoles("ADMIN", "STAFF", "CENTER_ADMIN"), calculateRanks);

export default router;

