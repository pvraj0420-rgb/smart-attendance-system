const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/auth.middleware');
const { requireEmployee, checkPermission } = require('../../middleware/role.middleware');

const dashboardController = require('../../controllers/employee/dashboard.controller');
const attendanceController = require('../../controllers/attendance.controller');
const attendanceCorrectionController = require('../../controllers/attendanceCorrection.controller');
const leaveController = require('../../controllers/employee/leave.controller');
const payrollController = require('../../controllers/employee/payroll.controller');
const holidayController = require('../../controllers/holiday.controller');
const notificationController = require('../../controllers/notification.controller');
const aiController = require('../../controllers/admin/ai.controller');
const documentController = require('../../controllers/document.controller');

// Guard all employee routes with base authentication
router.use(verifyToken, requireEmployee);

// Dashboard
<<<<<<< HEAD
router.get('/dashboard', checkPermission('dashboard.view'), dashboardController.getEmployeeDashboard);
=======
router.get('/dashboard', dashboardController.getEmployeeDashboard);
router.get('/dashboard/stats', dashboardController.getEmployeeDashboard);
>>>>>>> origin/che

// Attendance Punch & History
router.post('/attendance/check-in', checkPermission('attendance.check_in'), attendanceController.checkIn);
router.post('/attendance/check-out', checkPermission('attendance.check_out'), attendanceController.checkOut);
router.post('/attendance/qr', checkPermission('attendance.check_in'), attendanceController.punchQR);
router.post('/attendance/gps', checkPermission('attendance.check_in'), attendanceController.punchGPS);
router.post('/attendance/rfid', checkPermission('attendance.check_in'), attendanceController.punchRFID);
router.get('/attendance/history', checkPermission('attendance.view.self'), attendanceController.getMyAttendance);
router.get('/attendance/today', checkPermission('attendance.view.self'), attendanceController.getTodayAttendance);
router.get('/attendance/my', checkPermission('attendance.view.self'), attendanceController.getMyAttendance);

// Attendance Corrections
router.post('/attendance-corrections', checkPermission('attendance.view.self'), attendanceCorrectionController.requestCorrection);
router.get('/attendance-corrections/my', checkPermission('attendance.view.self'), attendanceCorrectionController.getMyCorrections);

// Leaves
router.get('/leaves', checkPermission('leave.view.self'), leaveController.getMyLeaves);
router.get('/leaves/my', checkPermission('leave.view.self'), leaveController.getMyLeaves);
router.get('/leaves/balances', checkPermission('leave.view.self'), leaveController.getMyLeaves);
router.post('/leaves', checkPermission('leave.apply'), leaveController.applyLeave);
router.post('/leaves/apply', checkPermission('leave.apply'), leaveController.applyLeave);
router.put('/leaves/:id/cancel', checkPermission('leave.apply'), leaveController.cancelLeave);

// Holidays (Live calendar query)
router.get('/holidays', checkPermission('holiday.view'), holidayController.getHolidays);

// Payroll (Respects individual user override DENY)
router.get('/payroll', checkPermission('payroll.view.self'), payrollController.getMyPayroll);
router.get('/payroll/my', checkPermission('payroll.view.self'), payrollController.getMyPayroll);

// Notifications
router.get('/notifications/my', checkPermission('notification.view.self'), notificationController.getMyNotifications);
router.get('/notifications/unread', checkPermission('notification.view.self'), notificationController.getUnreadNotifications);
router.get('/notifications/unread-count', notificationController.getUnreadCount);
router.put('/notifications/:id/read', notificationController.markAsRead);
router.put('/notifications/read-all', notificationController.markAllAsRead);

// Documents
router.get('/documents', checkPermission('employee.view.self'), documentController.getAllDocuments);

// AI Chatbot Assistant for employee queries
router.post('/ai/chat', checkPermission('dashboard.view'), aiController.handleAIChat);

module.exports = router;
