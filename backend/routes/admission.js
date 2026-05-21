import express from 'express';
import { 
  verifyScholarship, 
  getFacilities, 
  calculateFees, 
  submitAdmission 
} from '../controllers/admission.js';

const router = express.Router();

router.get('/verify-scholarship/:applicationId', verifyScholarship);
router.get('/facilities/:centerId', getFacilities);
router.post('/calculate-fees', calculateFees);
router.post('/submit', submitAdmission);

export default router;
