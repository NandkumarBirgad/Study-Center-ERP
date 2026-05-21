import express from 'express';
import { getCenters } from '../controllers/center.js';

const router = express.Router();

router.get('/', getCenters);

export default router;
