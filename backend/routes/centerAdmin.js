import express from 'express';
import {
  getCenterDashboard,
  getCenterStudents, admitStudent,
  getCenterFeeStatus, collectFee, getFeeHistory,
  getCenterRooms, addRoom, allocateHostelBed, deallocateHostelBed,
  collectHostelFee, getHostelFeeStatus, collectHostelFeeNew, getHostelFeeHistory,
  getMessRegistrations, registerMess, cancelMessRegistration,
  getMessStudents, getMessLogs, markMeal, getMessDailySummary,
  getMessFeeStatus, collectMessFee, getMessFeeHistory,
  getMessDashboard,
  getCenterBooks, addBook, issueBook, returnBook, getIssuedBooks, payFine,
  // Accounts
  getAccountsDashboard, getExpenses, addExpense, deleteExpense, getFeeCollectionReport,
} from '../controllers/centerAdmin.js';

const router = express.Router({ mergeParams: true });

// Dashboard
router.get('/dashboard', getCenterDashboard);

// Admission & Students
router.get('/students', getCenterStudents);
router.post('/students/admit', admitStudent);

// Fees
router.get('/fees', getCenterFeeStatus);
router.post('/fees/collect', collectFee);
router.get('/fees/history', getFeeHistory);

// Hostel
router.get('/hostel/rooms', getCenterRooms);
router.post('/hostel/rooms', addRoom);
router.post('/hostel/allocate', allocateHostelBed);
router.post('/hostel/deallocate', deallocateHostelBed);
router.post('/hostel/fees', collectHostelFee);           // legacy
router.get('/hostel/fee-status', getHostelFeeStatus);    // current month status
router.post('/hostel/fees/collect', collectHostelFeeNew); // dedicated model
router.get('/hostel/fees/history', getHostelFeeHistory); // payment history

// ── Mess ──────────────────────────────────────────────────────────────────────
// Registration
router.get('/mess/registrations', getMessRegistrations);
router.post('/mess/register', registerMess);
router.patch('/mess/registrations/:id/cancel', cancelMessRegistration);

// Meal tracking
router.get('/mess/students', getMessStudents);
router.get('/mess/logs', getMessLogs);
router.post('/mess/mark', markMeal);
router.get('/mess/summary', getMessDailySummary);

// Mess fees
router.get('/mess/fee-status', getMessFeeStatus);
router.post('/mess/fees/collect', collectMessFee);
router.get('/mess/fees/history', getMessFeeHistory);

// Mess dashboard
router.get('/mess/dashboard', getMessDashboard);

// Library
router.get('/library/books', getCenterBooks);
router.post('/library/books', addBook);
router.post('/library/issue', issueBook);
router.patch('/library/return/:id', returnBook);
router.get('/library/issued', getIssuedBooks);
router.patch('/library/fine/:id/pay', payFine);

// ── Accounts Module ───────────────────────────────────────────────────────────
router.get('/accounts/dashboard', getAccountsDashboard);
router.get('/accounts/expenses', getExpenses);
router.post('/accounts/expenses', addExpense);
router.delete('/accounts/expenses/:id', deleteExpense);
router.get('/accounts/fee-collection', getFeeCollectionReport);

export default router;
