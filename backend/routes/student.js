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
  getStudentDetails,
  registerStudent
} from '../controllers/student.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Public registration route
router.post('/register', registerStudent);

router.use(authMiddleware);

// GET all students
router.get('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getAllStudents);

// GET student details (must come before /:id)
router.get('/:id/details', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getStudentDetails);

// GET student by ID
router.get('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getStudentById);

// GET student by RSC number
router.get('/rsc/:rscNumber', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getStudentByRSC);

// GET students by center
router.get('/center/:centerId', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getStudentsByCenter);

// CREATE new student
router.post('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), createStudent);

// UPDATE student
router.put('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), updateStudent);

// DELETE student
router.delete('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), deleteStudent);

// ADD address to student
router.post('/:id/addresses', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), addAddress);

// REMOVE address from student
router.delete('/:id/addresses/:addressId', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), removeAddress);

export default router;