import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { errorHandler } from './middleware/errorHandler.js';
import { auditMiddleware } from './utils/auditLogger.js';
import './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(auditMiddleware);

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running', status: 'OK' });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// New APIs will be mounted here as we build them out
import admissionRoutes from './routes/admission.js';
import centerRoutes from './routes/center.js';
import dashboardRoutes from './routes/dashboard.js';
import hostelRoutes from './routes/hostel.js';
import accessRoutes from './routes/access.js';
import authRoutes from './routes/auth.js';

import studentRoutes from './routes/student.js';
import transactionRoutes from './routes/transaction.js';
import libraryRoutes from './routes/library.js';
import scholarshipRoutes from './routes/scholarship.js';
import feesRoutes from './routes/fees.js';
import messRoutes from './routes/mess.js';
import historyRoutes from './routes/history.js';
import centerAdminRoutes from './routes/centerAdmin.js';
import superAdminRoutes from './routes/superAdmin.js';

app.use('/api/admissions', admissionRoutes);
app.use('/api/centers', centerRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/hostels', hostelRoutes);
app.use('/api/access', accessRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/mess', messRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/center/:centerId', centerAdminRoutes);
app.use('/api/super', superAdminRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;