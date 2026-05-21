import express from 'express';
const router = express.Router();
import { getScholarships, uploadMeritList, verifyEligibility, getStats } from '../controllers/scholarship.js';

router.get('/', getScholarships);
router.post('/upload', uploadMeritList);
router.get('/verify/:applicationId', verifyEligibility);
router.get('/stats', getStats);

export default router;
