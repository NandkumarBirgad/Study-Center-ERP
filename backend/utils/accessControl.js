import Staff from "../models/Staff.js";
import Student from "../models/Student.js";

const DEFAULT_DENIED_STATUS = 403;

const scopedRoles = ["CENTER_ADMIN", "STAFF"];
const accountantRoles = ["ACCOUNTANT"];

/**
 * Resolve the list of centers the current user can access.
 * @param {Object} req Express request (requires req.user from authMiddleware)
 * @param {Object} options Additional options
 * @param {boolean} options.includeAccountant Whether accountants are permitted
 * @returns {{hasFullAccess?: boolean, centerIds?: string[], denied?: boolean, reason?: string, status?: number}}
 */
export const resolveCenterScope = async (
  req,
  { includeAccountant = false, allowStudent = false } = {}
) => {
  if (!req.user) {
    return {
      denied: true,
      reason: "Authentication required",
      status: 401,
    };
  }

  const { role, centerId, id, type } = req.user;

  if (type === "student") {
    if (!allowStudent) {
      return {
        denied: true,
        reason: "Access denied for student accounts",
        status: DEFAULT_DENIED_STATUS,
      };
    }

    const student = await Student.findById(id).select("center deleted");

    if (!student || student.deleted) {
      return {
        denied: true,
        reason: "Student profile not found",
        status: 404,
      };
    }

    if (!student.center) {
      return {
        denied: true,
        reason: "Student is not assigned to any center",
        status: DEFAULT_DENIED_STATUS,
      };
    }

    return {
      hasFullAccess: false,
      centerIds: [student.center.toString()],
      studentId: student._id.toString(),
    };
  }

  if (role === "ADMIN") {
    return { hasFullAccess: true, centerIds: [] };
  }

  const allowedRoles = includeAccountant
    ? [...scopedRoles, ...accountantRoles]
    : scopedRoles;

  if (!allowedRoles.includes(role)) {
    return {
      denied: true,
      reason: "Access denied for this role",
      status: DEFAULT_DENIED_STATUS,
    };
  }

  if (centerId) {
    return { hasFullAccess: false, centerIds: [centerId] };
  }

  const user = await Staff.findById(id).select("center").lean();

  if (!user?.center) {
    return {
      denied: true,
      reason: "No center assigned to the current user",
      status: DEFAULT_DENIED_STATUS,
    };
  }

  return {
    hasFullAccess: false,
    centerIds: [user.center.toString()],
  };
};

/**
 * Verify that the provided center id is within the user's allowed scope.
 * @param {Object} req Express request
 * @param {string|ObjectId} centerId The center id to verify
 * @param {Object} options Additional options as in resolveCenterScope
 * @returns {{allowed: boolean, denied?: boolean, reason?: string, status?: number}}
 */
export const ensureCenterScope = async (
  req,
  centerId,
  options = {}
) => {
  const scope = await resolveCenterScope(req, options);

  if (scope.denied) {
    return { allowed: false, ...scope };
  }

  if (scope.hasFullAccess) {
    return { allowed: true };
  }

  const targetId = centerId?.toString();
  if (!targetId || !scope.centerIds.includes(targetId)) {
    return {
      allowed: false,
      denied: true,
      reason: "You are not authorized to manage this center",
      status: DEFAULT_DENIED_STATUS,
    };
  }

  return { allowed: true };
};

