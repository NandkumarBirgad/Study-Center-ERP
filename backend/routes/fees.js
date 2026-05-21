import express from 'express';
const router = express.Router();
import { getFeeStatus, renewFee, getPaymentHistory, sendExpiryReminders } from '../controllers/fees.js';

router.get('/status', getFeeStatus);
router.post('/renew', renewFee);
router.get('/history/:studentId', getPaymentHistory);
router.post('/send-reminders', sendExpiryReminders);

export default router;
