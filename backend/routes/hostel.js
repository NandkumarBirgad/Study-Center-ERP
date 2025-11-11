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

const router = express.Router();

// GET all hostels
router.get('/', getAllHostels);

// GET hostel details with all related data (must come before /:id)
router.get('/:id/details', getHostelDetails);

// GET hostel by ID
router.get('/:id', getHostelById);

// GET hostels by center
router.get('/center/:centerId', getHostelsByCenter);

// GET hostels by type
router.get('/type/:type', getHostelsByType);

// CREATE new hostel
router.post('/', createHostel);

// UPDATE hostel
router.put('/:id', updateHostel);

// DELETE hostel
router.delete('/:id', deleteHostel);

export default router;