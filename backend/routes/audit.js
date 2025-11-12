import express from "express";
import { getAuditLogs } from "../controllers/audit.js";
import { authMiddleware, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/logs",
  authMiddleware,
  authorizeRoles("ADMIN", "CENTER_ADMIN"),
  getAuditLogs
);

export default router;


