import express from 'express';
import { getDashboardStats } from '../controllers/dashboard.js';

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', getDashboardStats);

export default router;
