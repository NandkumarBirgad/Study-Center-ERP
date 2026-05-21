import express from 'express';
const router = express.Router();
import { getMessLogs, getDailySummary } from '../controllers/mess.js';

router.get('/logs', getMessLogs);
router.get('/summary', getDailySummary);

export default router;
