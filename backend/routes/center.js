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

const router = express.Router();

// GET all centers
router.get('/', getAllCenters);

// GET center statistics (must come before /:id)
router.get('/:id/stats', getCenterStats);

// GET center details with all related data (must come before /:id)
router.get('/:id/details', getCenterDetails);

// GET center by ID
router.get('/:id', getCenterById);

// CREATE new center
router.post('/', createCenter);

// UPDATE center
router.put('/:id', updateCenter);

// DELETE center
router.delete('/:id', deleteCenter);

export default router;