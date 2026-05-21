import FeePayment from '../models/FeePayment.js';
import Expense from '../models/Expense.js';

export const getAllTransactions = async (req, res, next) => {
  try {
    const feePayments = await FeePayment.find().populate('centerId').populate('studentId');
    const expenses = await Expense.find().populate('centerId');

    const credits = feePayments.map(fp => ({
      _id: fp._id,
      date: fp.paymentDate,
      details: fp.remarks || 'Fee Payment',
      category: 'Fee',
      type: 'CREDIT',
      amount: fp.amountPaid,
      center: fp.centerId ? { _id: fp.centerId._id, centerName: fp.centerId.centerName || fp.centerId.name } : null,
      admission: fp.studentId ? { _id: fp.studentId._id, studentName: fp.studentId.fullName || fp.studentId.studentName } : null
    }));

    const debits = expenses.map(ex => ({
      _id: ex._id,
      date: ex.date,
      details: ex.description || 'Expense',
      category: ex.category,
      type: 'DEBIT',
      amount: ex.amount,
      center: ex.centerId ? { _id: ex.centerId._id, centerName: ex.centerId.centerName || ex.centerId.name } : null,
      admission: null
    }));

    const transactions = [...credits, ...debits].sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      success: true,
      data: { transactions }
    });
  } catch (error) {
    next(error);
  }
};

export const createTransaction = async (req, res, next) => {
  try {
    const { type, category, amount, date, center, admission, details, remark } = req.body;
    
    if (type === 'CREDIT') {
      await FeePayment.create({
        studentId: admission,
        centerId: center,
        amountPaid: amount,
        paymentDate: date || new Date(),
        remarks: details || remark
      });
    } else {
      await Expense.create({
        centerId: center,
        category: category || 'Other',
        amount: amount,
        date: date || new Date(),
        description: details || remark
      });
    }
    
    res.status(201).json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getTransactionDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check FeePayment first
    let fp = await FeePayment.findById(id).populate('centerId').populate('studentId');
    if (fp) {
      const transaction = {
        _id: fp._id,
        date: fp.paymentDate,
        details: fp.remarks || 'Fee Payment',
        category: 'Fee',
        type: 'CREDIT',
        amount: fp.amountPaid,
        center: fp.centerId ? { _id: fp.centerId._id, centerName: fp.centerId.centerName || fp.centerId.name } : null,
        admission: fp.studentId ? { _id: fp.studentId._id, studentName: fp.studentId.fullName || fp.studentId.studentName, rscNumber: fp.studentId.rscNumber, mobileNumber: fp.studentId.mobile } : null
      };
      return res.status(200).json({ success: true, transaction });
    }

    // Check Expense
    let ex = await Expense.findById(id).populate('centerId');
    if (ex) {
      const transaction = {
        _id: ex._id,
        date: ex.date,
        details: ex.description || 'Expense',
        category: ex.category,
        type: 'DEBIT',
        amount: ex.amount,
        center: ex.centerId ? { _id: ex.centerId._id, centerName: ex.centerId.centerName || ex.centerId.name } : null,
        admission: null
      };
      return res.status(200).json({ success: true, transaction });
    }

    return res.status(404).json({ success: false, error: 'Transaction not found' });
  } catch (error) {
    next(error);
  }
};

