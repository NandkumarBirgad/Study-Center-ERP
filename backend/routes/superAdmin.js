import express from 'express';
import {
  getSuperDashboard,
  getSuperCenters, addSuperCenter, updateSuperCenter, toggleCenterStatus,
  getSuperAdmins, createSuperAdmin, toggleAdminStatus, resetAdminPassword,
  getSuperStudents,
  getSuperFinanceDashboard, getSuperFinanceReport,
  getSuperReports,
  sendNotification, getLogs, createSupportTicket,
  getMeritStudents, uploadMeritList, updateMeritStudent, deleteMeritStudent, lookupMeritStudent, getMeritAnalytics,
} from '../controllers/superAdmin.js';

const router = express.Router();

router.get('/dashboard', getSuperDashboard);
router.get('/activities', (req, res) => res.json({ success: true, data: [] }));

// Centers
router.get('/centers', getSuperCenters);
router.post('/centers', addSuperCenter);
router.put('/centers/:id', updateSuperCenter);
router.patch('/centers/:id/toggle', toggleCenterStatus);

// Center Admins
router.get('/center-admins', getSuperAdmins);
router.post('/center-admins', createSuperAdmin);
router.patch('/center-admins/:id/toggle', toggleAdminStatus);
router.patch('/center-admins/:id/reset-password', resetAdminPassword);

// Students
router.get('/students', getSuperStudents);

// Finance
router.get('/finance/dashboard', getSuperFinanceDashboard);
router.get('/finance/report', getSuperFinanceReport);

// Reports
router.get('/reports', getSuperReports);

// Notifications, Logs, Support
router.post('/notifications', sendNotification);
router.get('/logs', getLogs);
router.post('/support', createSupportTicket);

// Merit List Management
router.get('/merit/analytics', getMeritAnalytics);
router.get('/merit', getMeritStudents);
router.post('/merit/upload', uploadMeritList);
router.put('/merit/:id', updateMeritStudent);
router.delete('/merit/:id', deleteMeritStudent);
router.get('/merit/lookup/:rollNumber', lookupMeritStudent);

export default router;
