import express from 'express';
import { getStudentHistory, searchStudent } from '../controllers/history.js';
const router = express.Router();

router.get('/search', searchStudent);
router.get('/:prn', getStudentHistory);

export default router;
