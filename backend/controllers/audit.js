import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logPath = path.resolve(__dirname, "../logs/audit.log");

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { limit = 50 } = req.query;
  try {
    const data = await fs.readFile(logPath, "utf8");
    const lines = data.trim().split("\n").filter(Boolean);
    const recent = lines.slice(-Math.abs(parseInt(limit, 10) || 50)).map((line) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        return { raw: line };
      }
    });

    return sendSuccess(res, "Audit logs fetched", { logs: recent.reverse() });
  } catch (error) {
    if (error.code === "ENOENT") {
      return sendSuccess(res, "Audit logs fetched", { logs: [] });
    }
    throw error;
  }
});


