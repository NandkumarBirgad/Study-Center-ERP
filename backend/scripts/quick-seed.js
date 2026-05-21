import mongoose from '../config/db.js';
import Center from '../models/Center.js';
import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import Expense from '../models/Expense.js';

const seed = async () => {
  try {
    console.log('Seeding initial mock data...');
    
    // Clear old data
    await Center.deleteMany({});
    await Student.deleteMany({});
    await FeePayment.deleteMany({});
    await Expense.deleteMany({});

    // Create Centers
    const c1 = await Center.create({ name: 'Ch. Sambhajinagar', address: 'Aurangabad City', contactNumber: '9999999999' });
    const c2 = await Center.create({ name: 'Latur', address: 'Latur City', contactNumber: '8888888888' });

    // Create Students
    const s1 = await Student.create({
      applicationId: 'APP123',
      rscNumber: 'RSC20250001',
      prn: 'PRN20250001',
      fullName: 'Rahul Sharma',
      mobile: '9876543210',
      parentMobile: '9876543211',
      address: 'Near CBS, Ch. Sambhajinagar',
      aadhaar: '123412341234',
      course: 'MPSC',
      centerId: c1._id,
      scholarshipStatus: 'Regular',
      isActive: true,
      validityStart: new Date(),
      validityEnd: new Date(new Date().setMonth(new Date().getMonth() + 6))
    });

    const s2 = await Student.create({
      applicationId: 'APP124',
      rscNumber: 'RSC20250002',
      prn: 'PRN20250002',
      fullName: 'Sneha Patil',
      mobile: '9876543212',
      parentMobile: '9876543213',
      address: 'Latur Center, Main Road',
      aadhaar: '234523452345',
      course: 'UPSC',
      centerId: c2._id,
      scholarshipStatus: 'Scholarship',
      isActive: true,
      validityStart: new Date(),
      validityEnd: new Date(new Date().setMonth(new Date().getMonth() + 12))
    });

    // Create Transactions (FeePayments & Expenses)
    await FeePayment.create({
      studentId: s1._id,
      centerId: c1._id,
      amountPaid: 15000,
      paymentMode: 'Online',
      transactionId: 'TXN12345',
      remarks: 'Initial Admission Payment',
      validityExtendedTo: s1.validityEnd
    });

    await FeePayment.create({
      studentId: s2._id,
      centerId: c2._id,
      amountPaid: 5000,
      paymentMode: 'Cash',
      transactionId: 'TXN12346',
      remarks: 'Part Payment for Admission',
      validityExtendedTo: s2.validityEnd
    });

    await Expense.create({
      centerId: c1._id,
      category: 'Electricity',
      amount: 4500,
      description: 'MSEB Electricity Bill for April'
    });

    await Expense.create({
      centerId: c2._id,
      category: 'Maintenance',
      amount: 2500,
      description: 'Plumbing and repairs'
    });

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during seed:', error);
    process.exit(1);
  }
};

seed();
