import express from "express";
import {
  getHealth,
  getCentersSummary,
  getTransactionsSummary,
  getCategoryBreakdown,
  getDashboardStats,
} from "../controllers/dashboard.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Health check (public)
router.get("/health", getHealth);

// All other routes require authentication
router.use(authMiddleware);

// Dashboard stats
router.get("/stats", getDashboardStats);

// Centers summary
router.get("/centers-summary", getCentersSummary);

// Transactions summary
router.get("/transactions-summary", getTransactionsSummary);

// Category breakdown
router.get("/category-breakdown", getCategoryBreakdown);

export default router;

