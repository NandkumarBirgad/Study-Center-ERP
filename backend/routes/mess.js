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

const router = express.Router();

// GET all mess facilities
router.get('/', getAllMess);

// GET mess details (must come before /:id)
router.get('/:id/details', getMessDetails);

// GET mess by ID
router.get('/:id', getMessById);

// GET mess by center
router.get('/center/:centerId', getMessByCenter);

// GET mess by hostel
router.get('/hostel/:hostelId', getMessByHostel);

// CREATE new mess
router.post('/', createMess);

// UPDATE mess
router.put('/:id', updateMess);

// DELETE mess
router.delete('/:id', deleteMess);

export default router;