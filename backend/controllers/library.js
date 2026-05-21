import Book from '../models/Book.js';
import IssuedBook from '../models/IssuedBook.js';
import Student from '../models/Student.js';

// Get all books (with filters)
export const getBooks = async (req, res, next) => {
  try {
    const { centerId, category, search } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const books = await Book.find(filter).populate('centerId', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: books });
  } catch (error) { next(error); }
};

// Add a new book
export const addBook = async (req, res, next) => {
  try {
    const { title, author, isbn, category, language, totalCopies, centerId, shelfLocation } = req.body;
    const book = await Book.create({
      title, author, isbn, category, language, centerId, shelfLocation,
      totalCopies: totalCopies || 1,
      availableCopies: totalCopies || 1,
    });
    res.status(201).json({ success: true, data: book });
  } catch (error) { next(error); }
};

// Issue a book to a student
export const issueBook = async (req, res, next) => {
  try {
    const { bookId, studentId } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, error: 'Book not found' });
    if (book.availableCopies <= 0) return res.status(400).json({ success: false, error: 'No copies available for this book' });

    // Check student has library access
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
    if (!student.facilities.library) return res.status(400).json({ success: false, error: 'Student has not opted for Library facility' });

    // Check student has no overdue books
    const overdue = await IssuedBook.findOne({ studentId, status: 'Overdue' });
    if (overdue) return res.status(400).json({ success: false, error: 'Student has overdue books. Clear dues first.' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 weeks

    const issued = await IssuedBook.create({
      bookId,
      studentId,
      centerId: student.centerId,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json({ success: true, message: `Book issued successfully. Due: ${dueDate.toLocaleDateString()}`, data: issued });
  } catch (error) { next(error); }
};

// Return a book
export const returnBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const issuedRecord = await IssuedBook.findById(id).populate('bookId');
    if (!issuedRecord) return res.status(404).json({ success: false, error: 'Issue record not found' });
    if (issuedRecord.status === 'Returned') return res.status(400).json({ success: false, error: 'Book already returned' });

    const today = new Date();
    const dueDate = new Date(issuedRecord.dueDate);
    let fine = 0;
    if (today > dueDate) {
      const daysLate = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 5; // ₹5 per day
    }

    issuedRecord.returnDate = today;
    issuedRecord.fine = fine;
    issuedRecord.status = 'Returned';
    await issuedRecord.save();

    // Restore book count
    await Book.findByIdAndUpdate(issuedRecord.bookId._id, { $inc: { availableCopies: 1 } });

    res.json({ success: true, message: fine > 0 ? `Book returned. Fine: ₹${fine}` : 'Book returned successfully!', data: issuedRecord });
  } catch (error) { next(error); }
};

// Get all issued books (with filters)
export const getIssuedBooks = async (req, res, next) => {
  try {
    const { centerId, status, studentId } = req.query;
    const filter = {};
    if (centerId) filter.centerId = centerId;
    if (status) filter.status = status;
    if (studentId) filter.studentId = studentId;

    // Update overdue status before fetching
    await IssuedBook.updateMany(
      { status: 'Issued', dueDate: { $lt: new Date() } },
      { $set: { status: 'Overdue' } }
    );

    const records = await IssuedBook.find(filter)
      .populate('bookId', 'title author isbn')
      .populate('studentId', 'fullName applicationId mobile')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};
