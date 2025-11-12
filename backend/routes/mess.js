import express from 'express';
import {
  getAllMess,
  getMessById,
  createMess,
  updateMess,
  deleteMess,
  getMessByCenter,
  getMessByHostel,
  getMessDetails
} from '../controllers/mess.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// GET all mess facilities
router.get('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getAllMess);

// GET mess details (must come before /:id)
router.get('/:id/details', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getMessDetails);

// GET mess by ID
router.get('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getMessById);

// GET mess by center
router.get('/center/:centerId', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getMessByCenter);

// GET mess by hostel
router.get('/hostel/:hostelId', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getMessByHostel);

// CREATE new mess
router.post('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), createMess);

// UPDATE mess
router.put('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), updateMess);

// DELETE mess
router.delete('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), deleteMess);

export default router;