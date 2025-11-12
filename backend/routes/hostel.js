import express from 'express';
import {
  getAllHostels,
  getHostelById,
  createHostel,
  updateHostel,
  deleteHostel,
  getHostelsByCenter,
  getHostelsByType,
  getHostelDetails
} from '../controllers/hostel.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// GET all hostels
router.get('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getAllHostels);

// GET hostel details with all related data (must come before /:id)
router.get('/:id/details', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getHostelDetails);

// GET hostel by ID
router.get('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getHostelById);

// GET hostels by center
router.get('/center/:centerId', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getHostelsByCenter);

// GET hostels by type
router.get('/type/:type', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getHostelsByType);

// CREATE new hostel
router.post('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), createHostel);

// UPDATE hostel
router.put('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), updateHostel);

// DELETE hostel
router.delete('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), deleteHostel);

export default router;