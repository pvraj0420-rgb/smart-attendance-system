const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/auth.middleware');
const { requireAdmin, requireSuperAdmin, requireHR } = require('../../middleware/role.middleware');

// Controllers
const dashboardController = require('../../controllers/admin/dashboard.controller');
const employeeController = require('../../controllers/admin/employee.controller');
const attendanceController = require('../../controllers/admin/attendance.controller');
const attendanceCorrectionController = require('../../controllers/attendanceCorrection.controller');
const leaveController = require('../../controllers/admin/leave.controller');
const departmentController = require('../../controllers/admin/department.controller');
const designationController = require('../../controllers/admin/designation.controller');
const branchController = require('../../controllers/admin/branch.controller');
const shiftController = require('../../controllers/admin/shift.controller');
const holidayController = require('../../controllers/holiday.controller');
const payrollController = require('../../controllers/admin/payroll.controller');
const reportController = require('../../controllers/admin/report.controller');
const aiController = require('../../controllers/admin/ai.controller');
const settingController = require('../../controllers/admin/setting.controller');
const logController = require('../../controllers/admin/log.controller');
const rfidController = require('../../controllers/rfid.controller');
const qrController = require('../../controllers/qr.controller');
const announcementController = require('../../controllers/announcement.controller');
const notificationController = require('../../controllers/notification.controller');
const documentController = require('../../controllers/document.controller');
const rolePermissionController = require('../../controllers/admin/rolePermission.controller');

// Trigger manual scheduler jobs
const { markLateArrivals, markCutoffAbsents, calculateOvertimeAndHours } = require('../../jobs/attendanceScheduler');

// Guard all HR & Admin routes with base HR verification
router.use(verifyToken, requireHR);

// 1. Dashboard
router.get('/dashboard', dashboardController.getDashboardStats);

// 2. Employees
router.get('/employees', employeeController.getAllEmployees);
router.get('/employees/:id', employeeController.getEmployeeById);
router.post('/employees', employeeController.createEmployee);
router.post('/employees/import', employeeController.bulkImportEmployees);
router.put('/employees/:id', employeeController.updateEmployee);
router.put('/employees/:id/status', employeeController.updateEmployeeStatus);
router.delete('/employees/:id', requireSuperAdmin, employeeController.deleteEmployee);

// 3. Departments
router.get('/departments', departmentController.getAllDepartments);
router.get('/departments/:id', departmentController.getDepartmentById);
router.post('/departments', requireSuperAdmin, departmentController.createDepartment);
router.put('/departments/:id', requireSuperAdmin, departmentController.updateDepartment);
router.delete('/departments/:id', requireSuperAdmin, departmentController.deleteDepartment);

// 4. Designations
router.get('/designations', designationController.getAllDesignations);
router.get('/designations/:id', designationController.getDesignationById);
router.post('/designations', requireSuperAdmin, designationController.createDesignation);
router.put('/designations/:id', requireSuperAdmin, designationController.updateDesignation);
router.delete('/designations/:id', requireSuperAdmin, designationController.deleteDesignation);

// 5. Branches (GPS Geofencing)
router.get('/branches', branchController.getAllBranches);
router.get('/branches/:id', branchController.getBranchById);
router.post('/branches', requireSuperAdmin, branchController.createBranch);
router.put('/branches/:id', requireSuperAdmin, branchController.updateBranch);
router.delete('/branches/:id', requireSuperAdmin, branchController.deleteBranch);

// 6. Shifts
router.get('/shifts', shiftController.getAllShifts);
router.get('/shifts/:id', shiftController.getShiftById);
router.post('/shifts', requireSuperAdmin, shiftController.createShift);
router.put('/shifts/:id', requireSuperAdmin, shiftController.updateShift);
router.delete('/shifts/:id', requireSuperAdmin, shiftController.deleteShift);

// 7. Attendance
router.get('/attendance', attendanceController.getAllAttendance);
router.post('/attendance/manual', attendanceController.manualPunchOverride);
router.get('/attendance/qr-token', attendanceController.generateQRCodeToken);
router.get('/attendance/logs', attendanceController.getAttendanceLogs);

// Attendance Corrections
router.get('/attendance-corrections', attendanceCorrectionController.getAllCorrections);
router.put('/attendance-corrections/:id/approve', attendanceCorrectionController.approveCorrection);
router.put('/attendance-corrections/:id/reject', attendanceCorrectionController.rejectCorrection);

// 8. Leaves
router.get('/leaves', leaveController.getAllLeaves);
router.get('/leaves/types', leaveController.getLeaveTypes);
router.put('/leaves/:id', leaveController.updateLeaveStatus);
router.put('/leaves/:id/approve', leaveController.approveLeave);
router.put('/leaves/:id/reject', leaveController.rejectLeave);

// 9. Holidays (Live dynamic calendar with ?year=)
router.get('/holidays', holidayController.getHolidays);
router.post('/holidays/sync', holidayController.syncHolidays);
router.get('/holidays/:id', holidayController.getHolidayById);
router.post('/holidays', holidayController.createHoliday);
router.post('/holidays/custom', holidayController.createHoliday);
router.put('/holidays/:id', holidayController.updateHoliday);
router.delete('/holidays/:id', requireSuperAdmin, holidayController.deleteHoliday);

// 10. Payroll
router.get('/payroll', payrollController.getAllPayroll);
router.get('/payroll/:id/payslip', payrollController.getPayslipById);
router.post('/payroll', payrollController.createPayroll);
router.post('/payroll/generate', payrollController.generateMonthlyPayroll);
router.put('/payroll/:id', payrollController.updatePayroll);
router.put('/payroll/:id/status', payrollController.updatePayrollStatus);

// 11. Reports
router.get('/reports/attendance', reportController.getAttendanceReport);
router.get('/reports/daily', reportController.getDailyReport);
router.get('/reports/weekly', reportController.getWeeklyReport);
router.get('/reports/monthly', reportController.getMonthlyReport);
router.get('/reports/yearly', reportController.getYearlyReport);
router.get('/reports/late', reportController.getLateReport);
router.get('/reports/absent', reportController.getAbsentReport);
router.get('/reports/leave', reportController.getLeaveReport);
router.get('/reports/overtime', reportController.getOvertimeReport);
router.get('/reports/missing-checkout', reportController.getMissingCheckoutReport);
router.get('/reports/departments', reportController.getDepartmentReport);
router.get('/reports/employee/:id', reportController.getEmployeeReport);
router.get('/reports/export', reportController.exportReport);

// 12. AI Insights & Natural Language Chatbot
router.get('/ai/insights', aiController.getAttendanceInsights);
router.get('/ai/attendance-insights', aiController.getAttendanceInsights);
router.get('/ai/attendance-prediction', aiController.getAttendancePrediction);
router.get('/ai/late-analysis', aiController.getLateAnalysis);
router.get('/ai/absence-analysis', aiController.getAbsenceAnalysis);
router.get('/ai/overtime-prediction', aiController.getOvertimePrediction);
router.get('/ai/attendance-forecast', aiController.getAttendanceForecast);
router.get('/ai/monthly-summary', aiController.getMonthlySummary);
router.post('/ai/chat', aiController.handleAIChat);

// 13. System Settings (Super Admin Only)
router.get('/settings', requireSuperAdmin, settingController.getSettings);
router.get('/settings/:key', requireSuperAdmin, settingController.getSettingByKey);
router.post('/settings', requireSuperAdmin, settingController.createSetting);
router.put('/settings/:key', requireSuperAdmin, settingController.updateSettingByKey);
router.put('/settings', requireSuperAdmin, settingController.updateSettings);
router.delete('/settings/:key', requireSuperAdmin, settingController.deleteSettingByKey);

// 14. RFID Management
router.get('/rfid', rfidController.getAllCards);
router.post('/rfid', rfidController.createCard);
router.put('/rfid/:id', rfidController.updateCard);
router.put('/rfid/:id/status', rfidController.updateCardStatus);
router.delete('/rfid/:id', requireSuperAdmin, rfidController.deleteCard);

// 15. QR Management
router.post('/qr/generate', qrController.generateQR);
router.get('/qr/active', qrController.getActiveQR);
router.post('/qr/verify', qrController.verifyQRToken);
router.delete('/qr/:id', requireSuperAdmin, qrController.deleteQR);

// 16. Announcements & Notifications
router.get('/announcements', announcementController.getAllAnnouncements);
router.get('/announcements/:id', announcementController.getAnnouncementById);
router.post('/announcements', announcementController.createAnnouncement);
router.put('/announcements/:id', announcementController.updateAnnouncement);
router.delete('/announcements/:id', requireSuperAdmin, announcementController.deleteAnnouncement);

router.get('/notifications', notificationController.getAllNotifications);
router.get('/notifications/unread-count', notificationController.getUnreadCount);
router.get('/notifications/validate-employee/:code', notificationController.validateEmployeeCode);
router.post('/notifications', notificationController.createNotification);
router.put('/notifications/:id/read', notificationController.markAsRead);
router.put('/notifications/read-all', notificationController.markAllAsRead);
router.delete('/notifications/:id', notificationController.deleteNotification);

// 17. Documents
router.get('/documents', documentController.getAllDocuments);
router.get('/documents/:id', documentController.getDocumentById);
router.post('/documents', documentController.createDocument);
router.delete('/documents/:id', documentController.deleteDocument);

// 18. Audit & Login Logs (Super Admin Only)
router.get('/logs/audit', requireSuperAdmin, logController.getAuditLogs);
router.get('/logs/login', requireSuperAdmin, logController.getLoginLogs);

// 19. Scheduler manual trigger endpoints (Super Admin Only)
router.post('/scheduler/mark-late', requireSuperAdmin, async (req, res) => {
  const result = await markLateArrivals();
  res.json({ success: true, message: 'Late arrival check completed', result });
});
router.post('/scheduler/cutoff-absent', requireSuperAdmin, async (req, res) => {
  const result = await markCutoffAbsents();
  res.json({ success: true, message: 'Cut-off absent marking completed', result });
});
router.post('/scheduler/calc-hours', requireSuperAdmin, async (req, res) => {
  const result = await calculateOvertimeAndHours();
  res.json({ success: true, message: 'Working hours & overtime calculation completed', result });
});

// 20. Roles & Permissions Management (Super Admin Exclusive for modifying)
router.get('/roles', rolePermissionController.getAllRoles);
router.post('/roles', requireSuperAdmin, rolePermissionController.createRole);
router.put('/roles/:id', requireSuperAdmin, rolePermissionController.updateRole);
router.delete('/roles/:id', requireSuperAdmin, rolePermissionController.deleteRole);

router.get('/permissions', rolePermissionController.getAllPermissions);
router.get('/roles/:id/permissions', rolePermissionController.getRolePermissions);
router.put('/roles/:id/permissions', requireSuperAdmin, rolePermissionController.updateRolePermissions);

module.exports = router;
