import express from "express";
import {
  registerForExam,
  getRegistrations,
  cancelRegistration,
  getMyRegistrations,
} from "../controllers/examRegistration.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", registerForExam);
router.get("/", getRegistrations);
router.get("/my", getMyRegistrations);
router.patch("/:id/cancel", cancelRegistration);

export default router;

