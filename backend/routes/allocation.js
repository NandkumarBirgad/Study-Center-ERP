import express from "express";
import {
  automatedAllocation,
  manualAllocation,
  getAllocations,
  getAllocationByStudent,
} from "../controllers/allocation.js";
import { authMiddleware, authorizeRoles, requireStudent } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Automated allocation (Admin/Center Admin only)
router.post("/automated", authorizeRoles("ADMIN", "CENTER_ADMIN"), automatedAllocation);

// Manual allocation (Admin/Center Admin only)
router.post("/manual", authorizeRoles("ADMIN", "CENTER_ADMIN"), manualAllocation);

// Get all allocations
router.get("/", getAllocations);

// Get allocation by student (students can view their own)
router.get("/student/:studentId", getAllocationByStudent);

export default router;

