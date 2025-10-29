import express from 'express';
import {
  adminLogin,
  studentLogin,
  verifyToken,
  changeAdminPassword,
  logout
} from '../controllers/auth.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/admin/login', adminLogin);
router.post('/student/login', studentLogin);
router.post('/verify', verifyToken);
router.post('/logout', logout);

// Protected routes
router.post('/admin/change-password', authMiddleware, changeAdminPassword);

export default router;