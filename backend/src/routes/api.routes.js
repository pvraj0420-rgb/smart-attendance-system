const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/role.middleware');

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

// 1. Authentication
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', verifyToken, authController.getMe);

// 2. Employee Management
router.get('/employees', verifyToken, employeeController.getAllEmployees);
router.get('/employees/:id', verifyToken, employeeController.getEmployeeById);
router.post('/employees', verifyToken, requireAdmin, employeeController.createEmployee);
router.put('/employees/:id', verifyToken, requireAdmin, employeeController.updateEmployee);
router.delete('/employees/:id', verifyToken, requireAdmin, employeeController.deleteEmployee);
router.put('/employees/:id/status', verifyToken, requireAdmin, employeeController.updateEmployeeStatus);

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
router.get('/attendance-corrections', verifyToken, requireAdmin, attendanceCorrectionController.getAllCorrections);
router.put('/attendance-corrections/:id/approve', verifyToken, requireAdmin, attendanceCorrectionController.approveCorrection);
router.put('/attendance-corrections/:id/reject', verifyToken, requireAdmin, attendanceCorrectionController.rejectCorrection);

// 5. Departments
router.get('/departments', verifyToken, departmentController.getAllDepartments);
router.get('/departments/:id', verifyToken, departmentController.getDepartmentById);
router.post('/departments', verifyToken, requireAdmin, departmentController.createDepartment);
router.put('/departments/:id', verifyToken, requireAdmin, departmentController.updateDepartment);
router.delete('/departments/:id', verifyToken, requireAdmin, departmentController.deleteDepartment);

// 6. Designations
router.get('/designations', verifyToken, designationController.getAllDesignations);
router.get('/designations/:id', verifyToken, designationController.getDesignationById);
router.post('/designations', verifyToken, requireAdmin, designationController.createDesignation);
router.put('/designations/:id', verifyToken, requireAdmin, designationController.updateDesignation);
router.delete('/designations/:id', verifyToken, requireAdmin, designationController.deleteDesignation);

// 7. Branches
router.get('/branches', verifyToken, branchController.getAllBranches);
router.get('/branches/:id', verifyToken, branchController.getBranchById);
router.post('/branches', verifyToken, requireAdmin, branchController.createBranch);
router.put('/branches/:id', verifyToken, requireAdmin, branchController.updateBranch);
router.delete('/branches/:id', verifyToken, requireAdmin, branchController.deleteBranch);

// 8. Shifts
router.get('/shifts', verifyToken, shiftController.getAllShifts);
router.get('/shifts/:id', verifyToken, shiftController.getShiftById);
router.post('/shifts', verifyToken, requireAdmin, shiftController.createShift);
router.put('/shifts/:id', verifyToken, requireAdmin, shiftController.updateShift);
router.delete('/shifts/:id', verifyToken, requireAdmin, shiftController.deleteShift);

// 9. Holidays (Live dynamic calendar with ?year=)
router.get('/holidays', verifyToken, holidayController.getHolidays);
router.post('/holidays/sync', verifyToken, requireAdmin, holidayController.syncHolidays);
router.get('/holidays/:id', verifyToken, holidayController.getHolidayById);
router.post('/holidays/custom', verifyToken, requireAdmin, holidayController.createHoliday);
router.post('/holidays', verifyToken, requireAdmin, holidayController.createHoliday);
router.put('/holidays/:id', verifyToken, requireAdmin, holidayController.updateHoliday);
router.delete('/holidays/:id', verifyToken, requireAdmin, holidayController.deleteHoliday);

// 10. Leaves
router.get('/leaves/my', verifyToken, empLeaveController.getMyLeaves);
router.post('/leaves', verifyToken, empLeaveController.applyLeave);
router.put('/leaves/:id/cancel', verifyToken, empLeaveController.cancelLeave);
router.get('/leaves', verifyToken, requireAdmin, leaveController.getAllLeaves);
router.put('/leaves/:id/approve', verifyToken, requireAdmin, leaveController.approveLeave);
router.put('/leaves/:id/reject', verifyToken, requireAdmin, leaveController.rejectLeave);
router.get('/leaves/types', verifyToken, leaveController.getLeaveTypes);

// 11. Payroll
router.get('/payroll/my', verifyToken, empPayrollController.getMyPayroll);
router.get('/payroll/:id/payslip', verifyToken, payrollController.getPayslipById);
router.get('/payroll', verifyToken, requireAdmin, payrollController.getAllPayroll);
router.post('/payroll', verifyToken, requireAdmin, payrollController.createPayroll);
router.put('/payroll/:id', verifyToken, requireAdmin, payrollController.updatePayroll);
router.post('/payroll/generate', verifyToken, requireAdmin, payrollController.generateMonthlyPayroll);

// 12. Reports
router.get('/reports/daily', verifyToken, requireAdmin, reportController.getDailyReport);
router.get('/reports/weekly', verifyToken, requireAdmin, reportController.getWeeklyReport);
router.get('/reports/monthly', verifyToken, requireAdmin, reportController.getMonthlyReport);
router.get('/reports/yearly', verifyToken, requireAdmin, reportController.getYearlyReport);
router.get('/reports/employee/:id', verifyToken, requireAdmin, reportController.getEmployeeReport);
router.get('/reports/department/:id', verifyToken, requireAdmin, reportController.getDepartmentReport);
router.get('/reports/late', verifyToken, requireAdmin, reportController.getLateReport);
router.get('/reports/absent', verifyToken, requireAdmin, reportController.getAbsentReport);
router.get('/reports/leave', verifyToken, requireAdmin, reportController.getLeaveReport);
router.get('/reports/overtime', verifyToken, requireAdmin, reportController.getOvertimeReport);
router.get('/reports/missing-checkout', verifyToken, requireAdmin, reportController.getMissingCheckoutReport);
router.get('/reports/export', verifyToken, requireAdmin, reportController.exportReport);

// 13. Notifications
router.get('/notifications', verifyToken, notificationController.getAllNotifications);
router.get('/notifications/my', verifyToken, notificationController.getMyNotifications);
router.get('/notifications/unread', verifyToken, notificationController.getUnreadNotifications);
router.get('/notifications/unread-count', verifyToken, notificationController.getUnreadCount);
router.get('/notifications/validate-employee/:code', verifyToken, notificationController.validateEmployeeCode);
router.post('/notifications', verifyToken, notificationController.createNotification);
router.put('/notifications/:id/read', verifyToken, notificationController.markAsRead);
router.put('/notifications/read-all', verifyToken, notificationController.markAllAsRead);
router.delete('/notifications/:id', verifyToken, notificationController.deleteNotification);

// 14. Announcements
router.get('/announcements', verifyToken, announcementController.getAllAnnouncements);
router.get('/announcements/:id', verifyToken, announcementController.getAnnouncementById);
router.post('/announcements', verifyToken, requireAdmin, announcementController.createAnnouncement);
router.put('/announcements/:id', verifyToken, requireAdmin, announcementController.updateAnnouncement);
router.delete('/announcements/:id', verifyToken, requireAdmin, announcementController.deleteAnnouncement);

// 15. Employee Documents
router.get('/documents', verifyToken, documentController.getAllDocuments);
router.post('/documents', verifyToken, documentController.createDocument);
router.get('/documents/:id', verifyToken, documentController.getDocumentById);
router.delete('/documents/:id', verifyToken, documentController.deleteDocument);

// 16. RFID Management
router.get('/rfid', verifyToken, requireAdmin, rfidController.getAllCards);
router.post('/rfid', verifyToken, requireAdmin, rfidController.createCard);
router.put('/rfid/:id', verifyToken, requireAdmin, rfidController.updateCard);
router.delete('/rfid/:id', verifyToken, requireAdmin, rfidController.deleteCard);
router.put('/rfid/:id/status', verifyToken, requireAdmin, rfidController.updateCardStatus);

// 17. QR Management
router.post('/qr/generate', verifyToken, requireAdmin, qrController.generateQR);
router.get('/qr/active', verifyToken, requireAdmin, qrController.getActiveQR);
router.post('/qr/verify', verifyToken, qrController.verifyQRToken);
router.delete('/qr/:id', verifyToken, requireAdmin, qrController.deleteQR);

// 18. AI Analytics
router.get('/ai/attendance-insights', verifyToken, aiController.getAttendanceInsights);
router.get('/ai/attendance-prediction', verifyToken, aiController.getAttendancePrediction);
router.get('/ai/late-analysis', verifyToken, aiController.getLateAnalysis);
router.get('/ai/absence-analysis', verifyToken, aiController.getAbsenceAnalysis);
router.get('/ai/overtime-prediction', verifyToken, aiController.getOvertimePrediction);
router.get('/ai/attendance-forecast', verifyToken, aiController.getAttendanceForecast);
router.get('/ai/monthly-summary', verifyToken, aiController.getMonthlySummary);
router.post('/ai/chat', verifyToken, aiController.handleAIChat);

// 19. Settings
router.get('/settings', verifyToken, requireAdmin, settingController.getSettings);
router.get('/settings/:key', verifyToken, requireAdmin, settingController.getSettingByKey);
router.post('/settings', verifyToken, requireAdmin, settingController.createSetting);
router.put('/settings/:key', verifyToken, requireAdmin, settingController.updateSettingByKey);
router.delete('/settings/:key', verifyToken, requireAdmin, settingController.deleteSettingByKey);

// 20. Audit & Login Logs
router.get('/logs/audit', verifyToken, requireAdmin, logController.getAuditLogs);
router.get('/logs/login', verifyToken, requireAdmin, logController.getLoginLogs);

module.exports = router;
