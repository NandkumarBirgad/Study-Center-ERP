import jwt from 'jsonwebtoken';
import { asyncHandler } from './errorHandler.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export const authMiddleware = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false,
      error: 'Authentication required' 
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        error: 'Invalid token' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        error: 'Token expired' 
      });
    }
    return res.status(401).json({ 
      success: false,
      error: 'Authentication failed' 
    });
  }
});

// Role-based middleware
export const authorizeRoles = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        error: 'Authentication required' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false,
        error: 'Access denied. Insufficient permissions.' 
      });
    }

    next();
  });
};

// Student-only middleware
export const requireStudent = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.type !== 'student') {
    return res.status(403).json({ 
      success: false,
      error: 'Student access only' 
    });
  }
  next();
});

// Admin-only middleware (for backward compatibility)
export const requireAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user || (req.user.type !== 'admin' && !['ADMIN', 'CENTER_ADMIN'].includes(req.user.role))) {
    return res.status(403).json({ 
      success: false,
      error: 'Admin access only' 
    });
  }
  next();
});

// Legacy export for backward compatibility
export const requireRole = authorizeRoles;
