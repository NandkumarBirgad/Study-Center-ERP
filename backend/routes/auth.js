import express from 'express';
import { adminLogin, centerLogin, studentLogin, verifyToken } from '../controllers/auth.js';

const router = express.Router();

router.post('/admin/login', adminLogin);
router.post('/center/login', centerLogin);
router.post('/student/login', studentLogin);
router.get('/verify', verifyToken);

export default router;
