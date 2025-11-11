import express from 'express';
import {
  getAllStudents,
  getStudentById,
  getStudentByRSC,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByCenter,
  addAddress,
  removeAddress,
  getStudentDetails
} from '../controllers/student.js';

const router = express.Router();

// GET all students
router.get('/', getAllStudents);

// GET student details (must come before /:id)
router.get('/:id/details', getStudentDetails);

// GET student by ID
router.get('/:id', getStudentById);

// GET student by RSC number
router.get('/rsc/:rscNumber', getStudentByRSC);

// GET students by center
router.get('/center/:centerId', getStudentsByCenter);

// CREATE new student
router.post('/', createStudent);

// UPDATE student
router.put('/:id', updateStudent);

// DELETE student
router.delete('/:id', deleteStudent);

// ADD address to student
router.post('/:id/addresses', addAddress);

// REMOVE address from student
router.delete('/:id/addresses/:addressId', removeAddress);

export default router;