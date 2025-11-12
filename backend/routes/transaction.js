import express from 'express';
import {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionsByCenter,
  getTransactionSummary,
  getCategoryBreakdown,
  getTransactionDetails
} from '../controllers/transaction.js';
import { authMiddleware, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);
const financeRoles = ['ADMIN', 'CENTER_ADMIN', 'STAFF', 'ACCOUNTANT'];

// GET all transactions
router.get('/', authorizeRoles(...financeRoles), getAllTransactions);

// GET transaction details (must come before /:id)
router.get('/:id/details', authorizeRoles(...financeRoles), getTransactionDetails);

// GET transaction by ID
router.get('/:id', authorizeRoles(...financeRoles), getTransactionById);

// GET transactions by center
router.get('/center/:centerId', authorizeRoles(...financeRoles), getTransactionsByCenter);

// GET transaction summary by center
router.get('/center/:centerId/summary', authorizeRoles(...financeRoles), getTransactionSummary);

// GET category breakdown by center
router.get('/center/:centerId/breakdown', authorizeRoles(...financeRoles), getCategoryBreakdown);

// CREATE new transaction
router.post('/', authorizeRoles(...financeRoles), createTransaction);

// UPDATE transaction
router.put('/:id', authorizeRoles(...financeRoles), updateTransaction);

// DELETE transaction
router.delete('/:id', authorizeRoles(...financeRoles), deleteTransaction);

export default router;