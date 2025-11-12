import express from 'express';
import { getPublicCenters } from '../controllers/center.js';

const router = express.Router();

router.get('/centers', getPublicCenters);

export default router;

