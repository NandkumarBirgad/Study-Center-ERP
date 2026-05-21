import express from 'express';
import { getRooms, createRoom, allocateBed, getPendingAllocations } from '../controllers/hostel.js';

const router = express.Router();

router.get('/rooms', getRooms);
router.post('/rooms', createRoom);
router.post('/allocate', allocateBed);
router.get('/pending', getPendingAllocations);

export default router;
