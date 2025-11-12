import Center from "../models/Center.js";
import Student from "../models/Student.js";
import Hostel from "../models/Hostel.js";
import Mess from "../models/Mess.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";

export const globalSearch = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return sendError(res, "Search query must be at least 2 characters", 400);
  }

  const regex = new RegExp(q.trim(), "i");

  const [centers, students, hostels, messes, transactions, users] = await Promise.all([
    Center.find({ deleted: false, $or: [{ centerName: regex }, { city: regex }, { state: regex }] })
      .select("centerName city state")
      .limit(5),
    Student.find({
      deleted: false,
      $or: [{ studentName: regex }, { rscNumber: regex }, { prn: regex }]
    })
      .populate("center", "centerName city state")
      .populate("hostel", "name type")
      .populate("mess", "messName status")
      .select("studentName rscNumber prn center hostel mess")
      .limit(5),
    Hostel.find({
      deleted: false,
      $or: [{ name: regex }, { address: regex }]
    })
      .populate("center", "centerName city state")
      .select("name type center")
      .limit(5),
    Mess.find({
      deleted: false,
      $or: [{ messName: regex }, { addresses: regex }]
    })
      .populate("center", "centerName city state")
      .populate("hostel", "name")
      .select("messName center hostel status")
      .limit(5),
    Transaction.find({
      deleted: false,
      $or: [{ details: regex }, { category: regex }, { remark: regex }]
    })
      .populate("center", "centerName")
      .populate("admission", "studentName rscNumber")
      .select("details type amount category center admission date")
      .limit(5),
    User.find({
      deleted: false,
      $or: [{ firstName: regex }, { lastName: regex }, { email: regex }, { role: regex }]
    })
      .populate("center", "centerName")
      .select("firstName lastName email role center")
      .limit(5)
  ]);

  return sendSuccess(res, "Search results fetched", {
    query: q,
    results: {
      centers,
      students,
      hostels,
      messes,
      transactions,
      users
    }
  });
});


