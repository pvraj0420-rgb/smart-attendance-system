const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const { requireAdmin, checkPermission } = require('../middleware/role.middleware');

// Controllers
const authController = require('../controllers/auth.controller');
const employeeController = require('../controllers/admin/employee.controller');
const attendanceController = require('../controllers/attendance.controller');
const attendanceCorrectionController = require('../controllers/attendanceCorrection.controller');
const departmentController = require('../controllers/admin/department.controller');
const designationController = require('../controllers/admin/designation.controller');
const branchController = require('../controllers/admin/branch.controller');
const shiftController = require('../controllers/admin/shift.controller');
const holidayController = require('../controllers/holiday.controller');
const leaveController = require('../controllers/admin/leave.controller');
const empLeaveController = require('../controllers/employee/leave.controller');
const payrollController = require('../controllers/admin/payroll.controller');
const empPayrollController = require('../controllers/employee/payroll.controller');
const reportController = require('../controllers/admin/report.controller');
const notificationController = require('../controllers/notification.controller');
const announcementController = require('../controllers/announcement.controller');
const documentController = require('../controllers/document.controller');
const rfidController = require('../controllers/rfid.controller');
const qrController = require('../controllers/qr.controller');
const aiController = require('../controllers/admin/ai.controller');
const settingController = require('../controllers/admin/setting.controller');
const logController = require('../controllers/admin/log.controller');
const legalPageController = require('../controllers/legalPage.controller');
const supportController = require('../controllers/support.controller');

// 1. Authentication
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', verifyToken, authController.getMe);

// 2. Employee Management
router.get('/employees', verifyToken, checkPermission('employee.view'), employeeController.getAllEmployees);
router.get('/employees/:id', verifyToken, checkPermission('employee.view'), employeeController.getEmployeeById);
router.post('/employees', verifyToken, checkPermission('employee.create'), employeeController.createEmployee);
router.put('/employees/:id', verifyToken, checkPermission('employee.update'), employeeController.updateEmployee);
router.delete('/employees/:id', verifyToken, checkPermission('employee.delete'), employeeController.deleteEmployee);
router.put('/employees/:id/status', verifyToken, checkPermission('employee.update'), employeeController.updateEmployeeStatus);

// 3. Attendance Management
router.get('/attendance/my', verifyToken, attendanceController.getMyAttendance);
router.get('/attendance/today', verifyToken, attendanceController.getTodayAttendance);
router.post('/attendance/check-in', verifyToken, attendanceController.checkIn);
router.post('/attendance/check-out', verifyToken, attendanceController.checkOut);
router.post('/attendance/qr', verifyToken, attendanceController.punchQR);
router.post('/attendance/qr/verify', verifyToken, attendanceController.verifyQR);
router.post('/attendance/gps', verifyToken, attendanceController.punchGPS);
router.post('/attendance/gps/verify', verifyToken, attendanceController.verifyGPS);
router.post('/attendance/rfid', verifyToken, attendanceController.punchRFID);
router.post('/attendance/rfid/verify', verifyToken, attendanceController.verifyRFID);

// 4. Attendance Corrections
router.post('/attendance-corrections', verifyToken, attendanceCorrectionController.requestCorrection);
router.get('/attendance-corrections/my', verifyToken, attendanceCorrectionController.getMyCorrections);
router.get('/attendance-corrections', verifyToken, checkPermission('attendance.view'), attendanceCorrectionController.getAllCorrections);
router.put('/attendance-corrections/:id/approve', verifyToken, checkPermission('attendance.correction.approve'), attendanceCorrectionController.approveCorrection);
router.put('/attendance-corrections/:id/reject', verifyToken, checkPermission('attendance.correction.approve'), attendanceCorrectionController.rejectCorrection);

// 5. Departments
router.get('/departments', verifyToken, checkPermission('employee.view'), departmentController.getAllDepartments);
router.get('/departments/:id', verifyToken, checkPermission('employee.view'), departmentController.getDepartmentById);
router.post('/departments', verifyToken, checkPermission('employee.create'), departmentController.createDepartment);
router.put('/departments/:id', verifyToken, checkPermission('employee.update'), departmentController.updateDepartment);
router.delete('/departments/:id', verifyToken, checkPermission('employee.delete'), departmentController.deleteDepartment);

// 6. Designations
router.get('/designations', verifyToken, checkPermission('employee.view'), designationController.getAllDesignations);
router.get('/designations/:id', verifyToken, checkPermission('employee.view'), designationController.getDesignationById);
router.post('/designations', verifyToken, checkPermission('employee.create'), designationController.createDesignation);
router.put('/designations/:id', verifyToken, checkPermission('employee.update'), designationController.updateDesignation);
router.delete('/designations/:id', verifyToken, checkPermission('employee.delete'), designationController.deleteDesignation);

// 7. Branches
router.get('/branches', verifyToken, checkPermission('employee.view'), branchController.getAllBranches);
router.get('/branches/:id', verifyToken, checkPermission('employee.view'), branchController.getBranchById);
router.post('/branches', verifyToken, checkPermission('settings.manage'), branchController.createBranch);
router.put('/branches/:id', verifyToken, checkPermission('settings.manage'), branchController.updateBranch);
router.delete('/branches/:id', verifyToken, checkPermission('settings.manage'), branchController.deleteBranch);

// 8. Shifts
router.get('/shifts', verifyToken, checkPermission('attendance.view'), shiftController.getAllShifts);
router.get('/shifts/:id', verifyToken, checkPermission('attendance.view'), shiftController.getShiftById);
router.post('/shifts', verifyToken, checkPermission('attendance.manual.override'), shiftController.createShift);
router.put('/shifts/:id', verifyToken, checkPermission('attendance.manual.override'), shiftController.updateShift);
router.delete('/shifts/:id', verifyToken, checkPermission('attendance.manual.override'), shiftController.deleteShift);

// 9. Holidays
router.get('/holidays', verifyToken, holidayController.getHolidays);
router.post('/holidays/sync', verifyToken, checkPermission('holiday.sync'), holidayController.syncHolidays);
router.get('/holidays/:id', verifyToken, holidayController.getHolidayById);
router.post('/holidays/custom', verifyToken, checkPermission('holiday.create'), holidayController.createHoliday);
router.post('/holidays', verifyToken, checkPermission('holiday.create'), holidayController.createHoliday);
router.put('/holidays/:id', verifyToken, checkPermission('holiday.update'), holidayController.updateHoliday);
router.delete('/holidays/:id', verifyToken, checkPermission('holiday.delete'), holidayController.deleteHoliday);

// 10. Leaves
router.get('/leaves/my', verifyToken, empLeaveController.getMyLeaves);
router.post('/leaves', verifyToken, empLeaveController.applyLeave);
router.put('/leaves/:id/cancel', verifyToken, empLeaveController.cancelLeave);
router.get('/leaves', verifyToken, checkPermission('leave.view'), leaveController.getAllLeaves);
router.put('/leaves/:id/approve', verifyToken, checkPermission('leave.approve'), leaveController.approveLeave);
router.put('/leaves/:id/reject', verifyToken, checkPermission('leave.reject'), leaveController.rejectLeave);
router.get('/leaves/types', verifyToken, leaveController.getLeaveTypes);

// 11. Payroll
router.get('/payroll/my', verifyToken, empPayrollController.getMyPayroll);
router.get('/payroll/:id/payslip', verifyToken, checkPermission('payroll.view'), payrollController.getPayslipById);
router.get('/payroll', verifyToken, checkPermission('payroll.view'), payrollController.getAllPayroll);
router.post('/payroll', verifyToken, checkPermission('payroll.generate'), payrollController.createPayroll);
router.put('/payroll/:id', verifyToken, checkPermission('payroll.update'), payrollController.updatePayroll);
router.post('/payroll/generate', verifyToken, checkPermission('payroll.generate'), payrollController.generateMonthlyPayroll);

// 12. Reports
router.get('/reports/daily', verifyToken, checkPermission('reports.attendance.view'), reportController.getDailyReport);
router.get('/reports/weekly', verifyToken, checkPermission('reports.attendance.view'), reportController.getWeeklyReport);
router.get('/reports/monthly', verifyToken, checkPermission('reports.attendance.view'), reportController.getMonthlyReport);
router.get('/reports/yearly', verifyToken, checkPermission('reports.attendance.view'), reportController.getYearlyReport);
router.get('/reports/employee/:id', verifyToken, checkPermission('reports.attendance.view'), reportController.getEmployeeReport);
router.get('/reports/department/:id', verifyToken, checkPermission('reports.attendance.view'), reportController.getDepartmentReport);
router.get('/reports/late', verifyToken, checkPermission('reports.attendance.view'), reportController.getLateReport);
router.get('/reports/absent', verifyToken, checkPermission('reports.attendance.view'), reportController.getAbsentReport);
router.get('/reports/leave', verifyToken, checkPermission('reports.attendance.view'), reportController.getLeaveReport);
router.get('/reports/overtime', verifyToken, checkPermission('reports.attendance.view'), reportController.getOvertimeReport);
router.get('/reports/missing-checkout', verifyToken, checkPermission('reports.attendance.view'), reportController.getMissingCheckoutReport);
router.get('/reports/export', verifyToken, checkPermission('reports.export'), reportController.exportReport);

// 13. Notifications
router.get('/notifications', verifyToken, checkPermission('notification.view'), notificationController.getAllNotifications);
router.get('/notifications/my', verifyToken, notificationController.getMyNotifications);
router.get('/notifications/unread', verifyToken, notificationController.getUnreadNotifications);
router.get('/notifications/unread-count', verifyToken, notificationController.getUnreadCount);
router.get('/notifications/recipients-summary', verifyToken, checkPermission('notification.view'), notificationController.getRecipientSummary);
router.get('/notifications/validate-employee/:code', verifyToken, notificationController.validateEmployeeCode);
router.get('/notifications/:id/recipients', verifyToken, checkPermission('notification.view'), notificationController.getNotificationRecipients);
router.post('/notifications', verifyToken, checkPermission('notification.create'), notificationController.createNotification);
router.put('/notifications/:id/read', verifyToken, notificationController.markAsRead);
router.put('/notifications/read-all', verifyToken, notificationController.markAllAsRead);
router.delete('/notifications/:id', verifyToken, checkPermission('notification.manage'), notificationController.deleteNotification);

// 14. Announcements
router.get('/announcements', verifyToken, announcementController.getAllAnnouncements);
router.get('/announcements/:id', verifyToken, announcementController.getAnnouncementById);
router.post('/announcements', verifyToken, checkPermission('notification.broadcast'), announcementController.createAnnouncement);
router.put('/announcements/:id', verifyToken, checkPermission('notification.broadcast'), announcementController.updateAnnouncement);
router.delete('/announcements/:id', verifyToken, checkPermission('notification.manage'), announcementController.deleteAnnouncement);

// 15. Employee Documents
router.get('/documents', verifyToken, checkPermission('employee.view'), documentController.getAllDocuments);
router.post('/documents', verifyToken, checkPermission('employee.update'), documentController.createDocument);
router.get('/documents/:id', verifyToken, checkPermission('employee.view'), documentController.getDocumentById);
router.delete('/documents/:id', verifyToken, checkPermission('employee.delete'), documentController.deleteDocument);

// 16. RFID Management
router.get('/rfid', verifyToken, checkPermission('attendance.view'), rfidController.getAllCards);
router.post('/rfid', verifyToken, checkPermission('attendance.manual.override'), rfidController.createCard);
router.put('/rfid/:id', verifyToken, checkPermission('attendance.manual.override'), rfidController.updateCard);
router.delete('/rfid/:id', verifyToken, checkPermission('attendance.manual.override'), rfidController.deleteCard);
router.put('/rfid/:id/status', verifyToken, checkPermission('attendance.manual.override'), rfidController.updateCardStatus);

// 17. QR Management
router.post('/qr/generate', verifyToken, checkPermission('attendance.view'), qrController.generateQR);
router.get('/qr/active', verifyToken, checkPermission('attendance.view'), qrController.getActiveQR);
router.post('/qr/verify', verifyToken, qrController.verifyQRToken);
router.delete('/qr/:id', verifyToken, checkPermission('attendance.manual.override'), qrController.deleteQR);

// 18. AI Analytics
router.get('/ai/attendance-insights', verifyToken, checkPermission('dashboard.analytics.view'), aiController.getAttendanceInsights);
router.get('/ai/attendance-prediction', verifyToken, checkPermission('reports.analytics.view'), aiController.getAttendancePrediction);
router.get('/ai/late-analysis', verifyToken, checkPermission('reports.analytics.view'), aiController.getLateAnalysis);
router.get('/ai/absence-analysis', verifyToken, checkPermission('reports.analytics.view'), aiController.getAbsenceAnalysis);
router.get('/ai/overtime-prediction', verifyToken, checkPermission('reports.analytics.view'), aiController.getOvertimePrediction);
router.get('/ai/attendance-forecast', verifyToken, checkPermission('reports.analytics.view'), aiController.getAttendanceForecast);
router.get('/ai/monthly-summary', verifyToken, checkPermission('reports.analytics.view'), aiController.getMonthlySummary);
router.post('/ai/chat', verifyToken, aiController.handleAIChat);

// 19. Settings
router.get('/settings', verifyToken, checkPermission('settings.view'), settingController.getSettings);
router.get('/settings/:key', verifyToken, checkPermission('settings.view'), settingController.getSettingByKey);
router.post('/settings', verifyToken, checkPermission('settings.manage'), settingController.createSetting);
router.put('/settings/:key', verifyToken, checkPermission('settings.manage'), settingController.updateSettingByKey);
router.delete('/settings/:key', verifyToken, checkPermission('settings.manage'), settingController.deleteSettingByKey);

// 20. Audit & Login Logs
router.get('/logs/audit', verifyToken, checkPermission('logs.audit.view'), logController.getAuditLogs);
router.get('/logs/login', verifyToken, checkPermission('logs.audit.view'), logController.getLoginLogs);

// 21. Dynamic Legal Pages & Support
router.get('/legal-pages/:key', legalPageController.getPublicLegalPage);
router.get('/support/faqs', supportController.getPublicFaqs);
router.post('/support/tickets', verifyToken.optionalToken, supportController.submitTicket);
router.get('/support/my-tickets', verifyToken, supportController.getMyTickets);

module.exports = router;
