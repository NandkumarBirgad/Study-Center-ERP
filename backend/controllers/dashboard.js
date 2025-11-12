import Center from "../models/Center.js";
import Student from "../models/Student.js";
import Hostel from "../models/Hostel.js";
import Mess from "../models/Mess.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { resolveCenterScope } from "../utils/accessControl.js";

// Health check
export const getHealth = asyncHandler(async (req, res) => {
  return sendSuccess(res, "System is healthy", {
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Centers summary
export const getCentersSummary = asyncHandler(async (req, res) => {
  const access = await resolveCenterScope(req);

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  const centerQuery = { deleted: false };

  if (!access.hasFullAccess) {
    centerQuery._id = { $in: access.centerIds };
  }

  const centers = await Center.find(centerQuery);
  const centersWithStats = await Promise.all(
    centers.map(async (center) => {
      const [students, hostels, messes, transactions] = await Promise.all([
        Student.countDocuments({ center: center._id, deleted: false }),
        Hostel.countDocuments({ center: center._id, deleted: false }),
        Mess.countDocuments({ center: center._id, deleted: false }),
        Transaction.find({ center: center._id, deleted: false }),
      ]);

      const revenue = transactions
        .filter((t) => t.type === "CREDIT")
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      return {
        _id: center._id,
        centerName: center.centerName,
        city: center.city,
        state: center.state,
        students: students,
        hostels: hostels,
        messes: messes,
        revenue,
      };
    })
  );

  return sendSuccess(res, "Centers summary fetched successfully", {
    centers: centersWithStats,
    total: centersWithStats.length,
  });
});

// Transactions summary
export const getTransactionsSummary = asyncHandler(async (req, res) => {
  const access = await resolveCenterScope(req, { includeAccountant: true });

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  const { startDate, endDate, centerId } = req.query;
  const query = { deleted: false };

  if (access.hasFullAccess) {
    if (centerId) {
      query.center = centerId;
    }
  } else {
    query.center = { $in: access.centerIds };
  }

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const transactions = await Transaction.find(query)
    .populate("center", "centerName city state")
    .sort({ date: -1 });

  const creditTotal = transactions
    .filter((t) => t.type === "CREDIT")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const debitTotal = transactions
    .filter((t) => t.type === "DEBIT")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const categoryBreakdown = transactions.reduce((acc, t) => {
    if (!acc[t.category]) {
      acc[t.category] = { credit: 0, debit: 0 };
    }
    if (t.type === "CREDIT") {
      acc[t.category].credit += t.amount || 0;
    } else {
      acc[t.category].debit += t.amount || 0;
    }
    return acc;
  }, {});

  return sendSuccess(res, "Transactions summary fetched successfully", {
    total: transactions.length,
    credit: creditTotal,
    debit: debitTotal,
    net: creditTotal - debitTotal,
    categoryBreakdown,
    transactions: transactions.slice(0, 10), // Recent 10
  });
});

// Category breakdown
export const getCategoryBreakdown = asyncHandler(async (req, res) => {
  const access = await resolveCenterScope(req, { includeAccountant: true });

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  const { centerId, startDate, endDate } = req.query;
  const query = { deleted: false };

  if (access.hasFullAccess) {
    if (centerId) {
      query.center = centerId;
    }
  } else {
    query.center = { $in: access.centerIds };
  }

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const transactions = await Transaction.find(query);

  const breakdown = transactions.reduce((acc, t) => {
    if (!acc[t.category]) {
      acc[t.category] = {
        category: t.category,
        type: t.type,
        count: 0,
        total: 0,
      };
    }
    acc[t.category].count += 1;
    acc[t.category].total += t.amount || 0;
    return acc;
  }, {});

  return sendSuccess(res, "Category breakdown fetched successfully", {
    breakdown: Object.values(breakdown),
  });
});

// Main dashboard stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const access = await resolveCenterScope(req);

  if (access.denied) {
    return sendError(res, access.reason, access.status || 403);
  }

  const centerFilter = { deleted: false };
  if (!access.hasFullAccess) {
    centerFilter._id = { $in: access.centerIds };
  }

  const entityCenterFilter = access.hasFullAccess
    ? {}
    : { center: access.centerIds.length > 1 ? { $in: access.centerIds } : access.centerIds[0] };

  const userFilter = { deleted: false };
  if (!access.hasFullAccess) {
    userFilter.center =
      access.centerIds.length > 1 ? { $in: access.centerIds } : access.centerIds[0];
  }

  const transactionFilter = { deleted: false };
  if (!access.hasFullAccess) {
    transactionFilter.center =
      access.centerIds.length > 1 ? { $in: access.centerIds } : access.centerIds[0];
  }

  const [centers, students, hostels, messes, users, transactions] = await Promise.all([
    Center.countDocuments(centerFilter),
    Student.countDocuments({ deleted: false, ...entityCenterFilter }),
    Hostel.countDocuments({ deleted: false, ...entityCenterFilter }),
    Mess.countDocuments({ deleted: false, ...entityCenterFilter }),
    User.countDocuments(userFilter),
    Transaction.find(transactionFilter),
  ]);

  const revenue = transactions
    .filter((t) => t.type === "CREDIT")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const expenses = transactions
    .filter((t) => t.type === "DEBIT")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const recentStudents = await Student.find({ deleted: false, ...entityCenterFilter })
    .populate("center", "centerName city state")
    .sort({ createdAt: -1 })
    .limit(5);

  const recentTransactions = await Transaction.find(transactionFilter)
    .populate("center", "centerName city state")
    .populate("admission", "rscNumber studentName")
    .sort({ date: -1 })
    .limit(5);

  return sendSuccess(res, "Dashboard stats fetched successfully", {
    stats: {
      centers,
      students,
      hostels,
      messes,
      users,
      revenue,
      expenses,
      net: revenue - expenses,
    },
    recentStudents,
    recentTransactions,
  });
});

