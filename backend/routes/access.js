import express from 'express';
import { scanRFID, getRecentLogs } from '../controllers/access.js';

const router = express.Router();

router.post('/scan', scanRFID);
router.get('/logs', getRecentLogs);

export default router;
