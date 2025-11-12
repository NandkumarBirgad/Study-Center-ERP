import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import centerRoutes from './routes/center.js';
import studentRoutes from './routes/student.js';
import transactionRoutes from './routes/transaction.js';
import hostelRoutes from './routes/hostel.js';
import messRoutes from './routes/mess.js';
import examRoutes from './routes/exam.js';
import examMarksRoutes from './routes/examMarks.js';
import examRegistrationRoutes from './routes/examRegistration.js';
import publicRoutes from './routes/public.js';
import allocationRoutes from './routes/allocation.js';
import dashboardRoutes from './routes/dashboard.js';
import meritListRoutes from './routes/meritList.js';
import searchRoutes from './routes/search.js';
import auditRoutes from './routes/audit.js';

// Import error handler
import { errorHandler } from './middleware/errorHandler.js';
import { auditMiddleware } from './utils/auditLogger.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(auditMiddleware);

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running', status: 'OK' });
});

// API Routes
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/centers', centerRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/hostels', hostelRoutes);
app.use('/api/mess', messRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/exam-marks', examMarksRoutes);
app.use('/api/exam-registrations', examRegistrationRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/merit-lists', meritListRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/audit', auditRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;