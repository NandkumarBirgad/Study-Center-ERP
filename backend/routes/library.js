import express from 'express';
const router = express.Router();
import { getBooks, addBook, issueBook, returnBook, getIssuedBooks } from '../controllers/library.js';

router.get('/books', getBooks);
router.post('/books', addBook);
router.get('/issued', getIssuedBooks);
router.post('/issue', issueBook);
router.put('/return/:id', returnBook);

export default router;
