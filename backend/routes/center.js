import express from 'express';
import {
  getAllCenters,
  getCenterById,
  createCenter,
  updateCenter,
  deleteCenter,
  getCenterStats
} from '../controllers/center.js';

const router = express.Router();

// GET all centers
router.get('/', getAllCenters);

// GET center by ID
router.get('/:id', getCenterById);

// GET center statistics
router.get('/:id/stats', getCenterStats);

// CREATE new center
router.post('/', createCenter);

// UPDATE center
router.put('/:id', updateCenter);

// DELETE center
router.delete('/:id', deleteCenter);

export default router;