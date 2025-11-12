import express from 'express';
import {
  getAllCenters,
  getCenterById,
  createCenter,
  updateCenter,
  deleteCenter,
  getCenterStats,
  getCenterDetails
} from '../controllers/center.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// GET all centers
router.get('/', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getAllCenters);

// GET center statistics (must come before /:id)
router.get('/:id/stats', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getCenterStats);

// GET center details with all related data (must come before /:id)
router.get('/:id/details', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getCenterDetails);

// GET center by ID
router.get('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), getCenterById);

// CREATE new center
router.post('/', authorizeRoles('ADMIN'), createCenter);

// UPDATE center
router.put('/:id', authorizeRoles('ADMIN', 'CENTER_ADMIN', 'STAFF'), updateCenter);

// DELETE center
router.delete('/:id', authorizeRoles('ADMIN'), deleteCenter);

export default router;