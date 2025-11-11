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

const router = express.Router();

// GET all transactions
router.get('/', getAllTransactions);

// GET transaction details (must come before /:id)
router.get('/:id/details', getTransactionDetails);

// GET transaction by ID
router.get('/:id', getTransactionById);

// GET transactions by center
router.get('/center/:centerId', getTransactionsByCenter);

// GET transaction summary by center
router.get('/center/:centerId/summary', getTransactionSummary);

// GET category breakdown by center
router.get('/center/:centerId/breakdown', getCategoryBreakdown);

// CREATE new transaction
router.post('/', createTransaction);

// UPDATE transaction
router.put('/:id', updateTransaction);

// DELETE transaction
router.delete('/:id', deleteTransaction);

export default router;