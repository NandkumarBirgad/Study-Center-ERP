import express from 'express';
import { getAllStudents, getStudentById, getStudentDetails } from '../controllers/student.js';

const router = express.Router();

router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.get('/:id/details', getStudentDetails);

export default router;
