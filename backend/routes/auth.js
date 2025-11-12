import express from 'express';
import {
  adminLogin,
  studentLogin,
  verifyToken,
  changeAdminPassword,
  logout,
  requestPasswordReset,
  resetPassword
} from '../controllers/auth.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/admin/login', adminLogin);
router.post('/student/login', studentLogin);
router.get('/verify', verifyToken);
router.post('/logout', logout);
router.post('/request-password-reset', requestPasswordReset);
router.post('/reset-password', resetPassword);

// Protected routes
router.post('/admin/change-password', authMiddleware, changeAdminPassword);

export default router;