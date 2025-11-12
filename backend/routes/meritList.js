import express from "express";
import {
  generateMeritList,
  getMeritList,
  getAllMeritLists,
} from "../controllers/meritList.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Generate merit list (Admin/Center Admin only)
router.post("/generate", authorizeRoles("ADMIN", "CENTER_ADMIN"), generateMeritList);

// Get merit list
router.get("/", getMeritList);

// Get all merit lists
router.get("/all", getAllMeritLists);

export default router;

