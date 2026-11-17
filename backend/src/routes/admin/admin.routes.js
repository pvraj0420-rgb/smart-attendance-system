const express = require('express');
const router = express.Router();
const verifyToken = require('../../middleware/auth.middleware');
const { requireSuperAdmin, requireHR, checkPermission, checkAnyPermission } = require('../../middleware/role.middleware');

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
const legalPageController = require('../../controllers/legalPage.controller');
const supportController = require('../../controllers/support.controller');

// Trigger manual scheduler jobs
const { markLateArrivals, markCutoffAbsents, calculateOvertimeAndHours } = require('../../jobs/attendanceScheduler');

// Base gate for all administrative routes (requires valid token & administrative access)
router.use(verifyToken, requireHR);

// 1. Dashboard
router.get('/dashboard', checkPermission('dashboard.view'), dashboardController.getDashboardStats);

// 2. Employees
router.get('/employees', checkPermission('employee.view'), employeeController.getAllEmployees);
router.get('/employees/:id', checkPermission('employee.view'), employeeController.getEmployeeById);
router.post('/employees', checkPermission('employee.create'), employeeController.createEmployee);
router.post('/employees/import', checkPermission('employee.create'), employeeController.bulkImportEmployees);
router.put('/employees/:id', checkPermission('employee.update'), employeeController.updateEmployee);
router.put('/employees/:id/status', checkPermission('employee.update'), employeeController.updateEmployeeStatus);
router.delete('/employees/:id', checkPermission('employee.delete'), employeeController.deleteEmployee);

// 3. Departments
router.get('/departments', checkPermission('employee.view'), departmentController.getAllDepartments);
router.get('/departments/:id', checkPermission('employee.view'), departmentController.getDepartmentById);
router.get('/departments/:id/staff', checkPermission('employee.view'), departmentController.getDepartmentStaff);
router.post('/departments/:id/staff', checkPermission('employee.update'), departmentController.assignDepartmentStaff);
router.delete('/departments/:id/staff/:employeeId', checkPermission('employee.update'), departmentController.removeDepartmentStaff);
router.post('/departments/import', checkPermission('employee.create'), departmentController.bulkImportDepartments);
router.post('/departments', checkPermission('employee.create'), departmentController.createDepartment);
router.put('/departments/:id', checkPermission('employee.update'), departmentController.updateDepartment);
router.delete('/departments/:id', checkPermission('employee.delete'), departmentController.deleteDepartment);

// 4. Designations
router.get('/designations', checkPermission('employee.view'), designationController.getAllDesignations);
router.get('/designations/:id', checkPermission('employee.view'), designationController.getDesignationById);
router.post('/designations/import', checkPermission('employee.create'), designationController.bulkImportDesignations);
router.post('/designations', checkPermission('employee.create'), designationController.createDesignation);
router.put('/designations/:id', checkPermission('employee.update'), designationController.updateDesignation);
router.delete('/designations/:id', checkPermission('employee.delete'), designationController.deleteDesignation);

// 5. Branches (GPS Geofencing)
router.get('/branches', checkPermission('employee.view'), branchController.getAllBranches);
router.get('/branches/:id', checkPermission('employee.view'), branchController.getBranchById);
router.post('/branches/import', checkAnyPermission(['settings.manage', 'employee.create', 'employee.manage']), branchController.bulkImportBranches);
router.post('/branches', checkAnyPermission(['settings.manage', 'employee.create', 'employee.manage']), branchController.createBranch);
router.put('/branches/:id', checkAnyPermission(['settings.manage', 'employee.update', 'employee.manage']), branchController.updateBranch);
router.delete('/branches/:id', checkAnyPermission(['settings.manage', 'employee.delete', 'employee.manage']), branchController.deleteBranch);

// 6. Shifts
router.get('/shifts', checkPermission('attendance.view'), shiftController.getAllShifts);
router.get('/shifts/:id', checkPermission('attendance.view'), shiftController.getShiftById);
router.post('/shifts/import', checkPermission('attendance.manual.override'), shiftController.bulkImportShifts);
router.post('/shifts', checkPermission('attendance.manual.override'), shiftController.createShift);
router.put('/shifts/:id', checkPermission('attendance.manual.override'), shiftController.updateShift);
router.delete('/shifts/:id', checkPermission('attendance.manual.override'), shiftController.deleteShift);

// 7. Attendance
router.get('/attendance', checkPermission('attendance.view'), attendanceController.getAllAttendance);
router.post('/attendance/import', checkPermission('attendance.manual.override'), reportController.importAttendanceReport);
router.post('/attendance/manual', checkPermission('attendance.manual.override'), attendanceController.manualPunchOverride);
router.put('/attendance/:id', checkPermission('attendance.edit'), attendanceController.updateAttendance);
router.delete('/attendance/:id', checkPermission('attendance.edit'), attendanceController.deleteAttendance);
router.get('/attendance/qr-token', checkPermission('attendance.view'), attendanceController.generateQRCodeToken);
router.get('/attendance/logs', checkPermission('attendance.view'), attendanceController.getAttendanceLogs);

// Attendance Corrections
router.get('/attendance-corrections', checkPermission('attendance.view'), attendanceCorrectionController.getAllCorrections);
router.put('/attendance-corrections/:id/approve', checkPermission('attendance.correction.approve'), attendanceCorrectionController.approveCorrection);
router.put('/attendance-corrections/:id/reject', checkPermission('attendance.correction.approve'), attendanceCorrectionController.rejectCorrection);

// 8. Leaves
router.get('/leaves', checkPermission('leave.view'), leaveController.getAllLeaves);
router.get('/leaves/types', checkPermission('leave.view'), leaveController.getLeaveTypes);
router.put('/leaves/:id', checkPermission('leave.approve'), leaveController.updateLeaveStatus);
router.put('/leaves/:id/approve', checkPermission('leave.approve'), leaveController.approveLeave);
router.put('/leaves/:id/reject', checkPermission('leave.reject'), leaveController.rejectLeave);

// 9. Holidays
router.get('/holidays', checkPermission('holiday.view'), holidayController.getHolidays);
router.post('/holidays/import', checkPermission('holiday.create'), holidayController.bulkImportHolidays);
router.post('/holidays/sync', checkPermission('holiday.sync'), holidayController.syncHolidays);
router.get('/holidays/:id', checkPermission('holiday.view'), holidayController.getHolidayById);
router.post('/holidays', checkPermission('holiday.create'), holidayController.createHoliday);
router.post('/holidays/custom', checkPermission('holiday.create'), holidayController.createHoliday);
router.put('/holidays/:id', checkPermission('holiday.update'), holidayController.updateHoliday);
router.delete('/holidays/:id', checkPermission('holiday.delete'), holidayController.deleteHoliday);

// 10. Payroll
router.get('/payroll', checkPermission('payroll.view'), payrollController.getAllPayroll);
router.get('/payroll/:id/payslip', checkPermission('payroll.view'), payrollController.getPayslipById);
router.post('/payroll', checkPermission('payroll.generate'), payrollController.createPayroll);
router.post('/payroll/generate', checkPermission('payroll.generate'), payrollController.generateMonthlyPayroll);
router.put('/payroll/:id', checkPermission('payroll.update'), payrollController.updatePayroll);
router.put('/payroll/:id/status', checkPermission('payroll.update'), payrollController.updatePayrollStatus);

// 11. Reports
router.get('/reports/attendance', checkPermission('reports.attendance.view'), reportController.getAttendanceReport);
router.get('/reports/daily', checkPermission('reports.attendance.view'), reportController.getDailyReport);
router.get('/reports/weekly', checkPermission('reports.attendance.view'), reportController.getWeeklyReport);
router.get('/reports/monthly', checkPermission('reports.attendance.view'), reportController.getMonthlyReport);
router.get('/reports/yearly', checkPermission('reports.attendance.view'), reportController.getYearlyReport);
router.get('/reports/late', checkPermission('reports.attendance.view'), reportController.getLateReport);
router.get('/reports/absent', checkPermission('reports.attendance.view'), reportController.getAbsentReport);
router.get('/reports/leave', checkPermission('reports.attendance.view'), reportController.getLeaveReport);
router.get('/reports/overtime', checkPermission('reports.attendance.view'), reportController.getOvertimeReport);
router.get('/reports/missing-checkout', checkPermission('reports.attendance.view'), reportController.getMissingCheckoutReport);
router.get('/reports/departments', checkPermission('reports.attendance.view'), reportController.getDepartmentReport);
router.get('/reports/employee/:id', checkPermission('reports.attendance.view'), reportController.getEmployeeReport);
router.get('/reports/export', checkPermission('reports.export'), reportController.exportReport);
router.post('/reports/import', checkPermission('reports.attendance.view'), reportController.importAttendanceReport);

// 12. AI Insights & Analytics
router.get('/ai/insights', checkPermission('dashboard.analytics.view'), aiController.getAttendanceInsights);
router.get('/ai/attendance-insights', checkPermission('dashboard.analytics.view'), aiController.getAttendanceInsights);
router.get('/ai/attendance-prediction', checkPermission('reports.analytics.view'), aiController.getAttendancePrediction);
router.get('/ai/late-analysis', checkPermission('reports.analytics.view'), aiController.getLateAnalysis);
router.get('/ai/absence-analysis', checkPermission('reports.analytics.view'), aiController.getAbsenceAnalysis);
router.get('/ai/overtime-prediction', checkPermission('reports.analytics.view'), aiController.getOvertimePrediction);
router.get('/ai/attendance-forecast', checkPermission('reports.analytics.view'), aiController.getAttendanceForecast);
router.get('/ai/monthly-summary', checkPermission('reports.analytics.view'), aiController.getMonthlySummary);
router.post('/ai/chat', checkPermission('dashboard.view'), aiController.handleAIChat);

// 13. System Settings
router.get('/settings', checkPermission('settings.view'), settingController.getSettings);
router.get('/settings/:key', checkPermission('settings.view'), settingController.getSettingByKey);
router.post('/settings', checkPermission('settings.manage'), settingController.createSetting);
router.put('/settings/:key', checkPermission('settings.manage'), settingController.updateSettingByKey);
router.put('/settings', checkPermission('settings.manage'), settingController.updateSettings);
router.delete('/settings/:key', checkPermission('settings.manage'), settingController.deleteSettingByKey);

// 13b. Dynamic Legal Pages Management
router.get('/legal-pages', checkPermission('settings.view'), legalPageController.getAdminLegalPages);
router.get('/legal-pages/:key', checkPermission('settings.view'), legalPageController.getAdminLegalPageByKey);
router.put('/legal-pages/:key', checkPermission('settings.manage'), legalPageController.updateLegalPage);
router.post('/legal-pages/:key/publish', checkPermission('settings.manage'), legalPageController.publishLegalPage);

// 13c. Support FAQs & Tickets Management
router.get('/faqs', checkPermission('settings.view'), supportController.getAdminFaqs);
router.post('/faqs', checkPermission('settings.manage'), supportController.createFaq);
router.put('/faqs/:id', checkPermission('settings.manage'), supportController.updateFaq);
router.delete('/faqs/:id', checkPermission('settings.manage'), supportController.deleteFaq);
router.get('/support/tickets', checkPermission('settings.view'), supportController.getAdminTickets);
router.put('/support/tickets/:id/status', checkPermission('settings.manage'), supportController.updateTicketStatus);

// 14. RFID Management
router.get('/rfid', checkPermission('attendance.view'), rfidController.getAllCards);
router.post('/rfid', checkPermission('attendance.manual.override'), rfidController.createCard);
router.put('/rfid/:id', checkPermission('attendance.manual.override'), rfidController.updateCard);
router.put('/rfid/:id/status', checkPermission('attendance.manual.override'), rfidController.updateCardStatus);
router.delete('/rfid/:id', checkPermission('attendance.manual.override'), rfidController.deleteCard);

// 15. QR Management
router.post('/qr/generate', checkPermission('attendance.view'), qrController.generateQR);
router.get('/qr/active', checkPermission('attendance.view'), qrController.getActiveQR);
router.post('/qr/verify', checkPermission('attendance.view'), qrController.verifyQRToken);
router.delete('/qr/:id', checkPermission('attendance.manual.override'), qrController.deleteQR);

// 16. Announcements & Notifications
router.get('/announcements', checkPermission('notification.view'), announcementController.getAllAnnouncements);
router.get('/announcements/:id', checkPermission('notification.view'), announcementController.getAnnouncementById);
router.post('/announcements', checkPermission('notification.broadcast'), announcementController.createAnnouncement);
router.put('/announcements/:id', checkPermission('notification.broadcast'), announcementController.updateAnnouncement);
router.delete('/announcements/:id', checkPermission('notification.manage'), announcementController.deleteAnnouncement);

router.get('/notifications', checkPermission('notification.view'), notificationController.getAllNotifications);
router.get('/notifications/unread-count', notificationController.getUnreadCount);
router.get('/notifications/recipients-summary', checkPermission('notification.view'), notificationController.getRecipientSummary);
router.get('/notifications/validate-employee/:code', notificationController.validateEmployeeCode);
router.get('/notifications/:id/recipients', checkPermission('notification.view'), notificationController.getNotificationRecipients);
router.post('/notifications', checkPermission('notification.create'), notificationController.createNotification);
router.put('/notifications/:id/read', notificationController.markAsRead);
router.put('/notifications/read-all', notificationController.markAllAsRead);
router.delete('/notifications/:id', checkPermission('notification.manage'), notificationController.deleteNotification);

// 17. Documents
router.get('/documents', checkPermission('employee.view'), documentController.getAllDocuments);
router.get('/documents/:id', checkPermission('employee.view'), documentController.getDocumentById);
router.post('/documents', checkPermission('employee.update'), documentController.createDocument);
router.delete('/documents/:id', checkPermission('employee.delete'), documentController.deleteDocument);

// 18. Audit & Login Logs
router.get('/logs/audit', checkPermission('logs.audit.view'), logController.getAuditLogs);
router.get('/logs/login', checkPermission('logs.audit.view'), logController.getLoginLogs);

// 19. Scheduler manual trigger endpoints (Super Admin / Attendance Manager)
router.post('/scheduler/mark-late', checkPermission('attendance.manual.override'), async (req, res) => {
  const result = await markLateArrivals();
  res.json({ success: true, message: 'Late arrival check completed', result });
});
router.post('/scheduler/cutoff-absent', checkPermission('attendance.manual.override'), async (req, res) => {
  const result = await markCutoffAbsents();
  res.json({ success: true, message: 'Cut-off absent marking completed', result });
});
router.post('/scheduler/calc-hours', checkPermission('attendance.manual.override'), async (req, res) => {
  const result = await calculateOvertimeAndHours();
  res.json({ success: true, message: 'Working hours & overtime calculation completed', result });
});

// 20. Roles & Permissions Management
router.get('/roles', checkPermission('role.view'), rolePermissionController.getAllRoles);
router.post('/roles', checkPermission('role.create'), rolePermissionController.createRole);
router.put('/roles/:id', checkPermission('role.edit'), rolePermissionController.updateRole);
router.delete('/roles/:id', checkPermission('role.delete'), rolePermissionController.deleteRole);

router.get('/permissions', checkPermission('permission.view'), rolePermissionController.getAllPermissions);
router.get('/roles/:id/permissions', checkPermission('permission.view'), rolePermissionController.getRolePermissions);
router.put('/roles/:id/permissions', checkPermission('permission.assign'), rolePermissionController.updateRolePermissions);

// 21. User Access Management (Individual Roles & Permission Overrides)
router.get('/users', checkPermission('user.view'), rolePermissionController.getAllUsers);
router.post('/users', checkAnyPermission(['user.manage', 'user.create']), rolePermissionController.createUser);
router.get('/users/:id/access', checkPermission('user.manage'), rolePermissionController.getUserAccessDetails);
router.put('/users/:id/role', checkAnyPermission(['user.manage', 'user.assign_role']), rolePermissionController.updateUserRole);
router.put('/users/:id/status', checkAnyPermission(['user.manage', 'user.update', 'user.delete']), rolePermissionController.updateUserStatus);
router.put('/users/:id/permissions', checkAnyPermission(['user.manage', 'permission.assign']), rolePermissionController.updateUserPermissions);
router.delete('/users/:id', checkAnyPermission(['user.manage', 'user.delete']), rolePermissionController.deleteUser);

module.exports = router;
