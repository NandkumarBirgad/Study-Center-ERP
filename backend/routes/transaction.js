import express from 'express';
import { getAllTransactions, createTransaction, getTransactionDetails } from '../controllers/transaction.js';

const router = express.Router();

router.get('/', getAllTransactions);
router.get('/:id/details', getTransactionDetails);
router.post('/', createTransaction);

export default router;
