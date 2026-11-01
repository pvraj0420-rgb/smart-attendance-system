const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/auth.middleware');
const { requireEmployee } = require('../../middleware/role.middleware');

const dashboardController = require('../../controllers/employee/dashboard.controller');
const attendanceController = require('../../controllers/attendance.controller');
const attendanceCorrectionController = require('../../controllers/attendanceCorrection.controller');
const leaveController = require('../../controllers/employee/leave.controller');
const payrollController = require('../../controllers/employee/payroll.controller');
const holidayController = require('../../controllers/holiday.controller');
const notificationController = require('../../controllers/notification.controller');
const aiController = require('../../controllers/admin/ai.controller');
const documentController = require('../../controllers/document.controller');

// Guard all employee routes
router.use(verifyToken, requireEmployee);

// Dashboard
router.get('/dashboard', dashboardController.getEmployeeDashboard);
router.get('/dashboard/stats', dashboardController.getEmployeeDashboard);

// Attendance Punch & History
router.post('/attendance/check-in', attendanceController.checkIn);
router.post('/attendance/check-out', attendanceController.checkOut);
router.post('/attendance/qr', attendanceController.punchQR);
router.post('/attendance/gps', attendanceController.punchGPS);
router.post('/attendance/rfid', attendanceController.punchRFID);
router.get('/attendance/history', attendanceController.getMyAttendance);
router.get('/attendance/today', attendanceController.getTodayAttendance);
router.get('/attendance/my', attendanceController.getMyAttendance);

// Attendance Corrections
router.post('/attendance-corrections', attendanceCorrectionController.requestCorrection);
router.get('/attendance-corrections/my', attendanceCorrectionController.getMyCorrections);

// Leaves
router.get('/leaves', leaveController.getMyLeaves);
router.get('/leaves/my', leaveController.getMyLeaves);
router.get('/leaves/balances', leaveController.getMyLeaves);
router.post('/leaves', leaveController.applyLeave);
router.post('/leaves/apply', leaveController.applyLeave);
router.put('/leaves/:id/cancel', leaveController.cancelLeave);

// Holidays (Live calendar query)
router.get('/holidays', holidayController.getHolidays);

// Payroll
router.get('/payroll', payrollController.getMyPayroll);
router.get('/payroll/my', payrollController.getMyPayroll);

// Notifications
router.get('/notifications/my', notificationController.getMyNotifications);
router.get('/notifications/unread', notificationController.getUnreadNotifications);
router.get('/notifications/unread-count', notificationController.getUnreadCount);
router.put('/notifications/:id/read', notificationController.markAsRead);
router.put('/notifications/read-all', notificationController.markAllAsRead);

// Documents
router.get('/documents', documentController.getAllDocuments);

// AI Chatbot Assistant for employee queries
router.post('/ai/chat', aiController.handleAIChat);

module.exports = router;
