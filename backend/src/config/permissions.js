/**
 * Master Permission Registry
 * Granular permissions categorized by functional module.
 */
const SYSTEM_PERMISSIONS = [
  // Dashboard
  { name: 'dashboard.view', module: 'Dashboard', description: 'View main administrative dashboard' },
  { name: 'dashboard.analytics.view', module: 'Dashboard', description: 'View organization-wide AI analytics and executive statistics' },

  // Employee Management
  { name: 'employee.view', module: 'Employee Management', description: 'View employees list and organization directory' },
  { name: 'employee.view.self', module: 'Employee Management', description: 'View own employee profile' },
  { name: 'employee.create', module: 'Employee Management', description: 'Create and onboard new employees' },
  { name: 'employee.update', module: 'Employee Management', description: 'Update existing employee records' },
  { name: 'employee.delete', module: 'Employee Management', description: 'Delete employee records' },
  { name: 'employee.export', module: 'Employee Management', description: 'Export employee data' },

  // Attendance Management
  { name: 'attendance.view', module: 'Attendance Management', description: 'View all organization attendance records' },
  { name: 'attendance.view.self', module: 'Attendance Management', description: 'View own attendance history' },
  { name: 'attendance.check_in', module: 'Attendance Management', description: 'Perform attendance check-in' },
  { name: 'attendance.check_out', module: 'Attendance Management', description: 'Perform attendance check-out' },
  { name: 'attendance.edit', module: 'Attendance Management', description: 'Edit existing attendance records' },
  { name: 'attendance.manual.override', module: 'Attendance Management', description: 'Perform manual punch override on behalf of staff' },
  { name: 'attendance.correction.approve', module: 'Attendance Management', description: 'Approve or reject attendance correction requests' },
  { name: 'attendance.export', module: 'Attendance Management', description: 'Export attendance reports and logs' },

  // Leave Management
  { name: 'leave.view', module: 'Leave Management', description: 'View all employee leave requests' },
  { name: 'leave.view.self', module: 'Leave Management', description: 'View own leave applications and balance' },
  { name: 'leave.apply', module: 'Leave Management', description: 'Apply for leave time-off' },
  { name: 'leave.approve', module: 'Leave Management', description: 'Approve pending employee leave requests' },
  { name: 'leave.reject', module: 'Leave Management', description: 'Reject pending employee leave requests' },
  { name: 'leave.manage', module: 'Leave Management', description: 'Configure leave types, allocations and policies' },

  // Holiday Management
  { name: 'holiday.view', module: 'Holiday Management', description: 'View official and calendar holidays' },
  { name: 'holiday.create', module: 'Holiday Management', description: 'Create custom company holidays' },
  { name: 'holiday.update', module: 'Holiday Management', description: 'Update holiday details' },
  { name: 'holiday.delete', module: 'Holiday Management', description: 'Delete holiday records' },
  { name: 'holiday.sync', module: 'Holiday Management', description: 'Synchronize live public calendar holidays' },

  // Payroll Management
  { name: 'payroll.view', module: 'Payroll Management', description: 'View all employee payroll and payslips' },
  { name: 'payroll.view.self', module: 'Payroll Management', description: 'View own salary payslips' },
  { name: 'payroll.generate', module: 'Payroll Management', description: 'Run monthly payroll batch calculation' },
  { name: 'payroll.update', module: 'Payroll Management', description: 'Update payroll entries and payment status' },
  { name: 'payroll.export', module: 'Payroll Management', description: 'Export payroll summaries' },

  // Notification Management
  { name: 'notification.view', module: 'Notification Management', description: 'View notification management console' },
  { name: 'notification.view.self', module: 'Notification Management', description: 'View own received notifications' },
  { name: 'notification.create', module: 'Notification Management', description: 'Send individual direct notifications' },
  { name: 'notification.broadcast', module: 'Notification Management', description: 'Broadcast company-wide announcements' },
  { name: 'notification.manage', module: 'Notification Management', description: 'Manage and delete broadcast notifications' },

  // Reports and Analytics
  { name: 'reports.view', module: 'Reports and Analytics', description: 'View analytical reports console' },
  { name: 'reports.attendance.view', module: 'Reports and Analytics', description: 'View detailed attendance reports' },
  { name: 'reports.payroll.view', module: 'Reports and Analytics', description: 'View detailed payroll cost reports' },
  { name: 'reports.export', module: 'Reports and Analytics', description: 'Export analytical reports (CSV/PDF)' },
  { name: 'reports.analytics.view', module: 'Reports and Analytics', description: 'View AI forecasting and predictive insights' },

  // User Management
  { name: 'user.view', module: 'User Management', description: 'View user accounts list' },
  { name: 'user.create', module: 'User Management', description: 'Create user accounts' },
  { name: 'user.update', module: 'User Management', description: 'Update user account information' },
  { name: 'user.delete', module: 'User Management', description: 'Delete or deactivate user accounts' },
  { name: 'user.assign_role', module: 'User Management', description: 'Assign or change role for a user' },
  { name: 'user.manage', module: 'User Management', description: 'Manage user access and individual permission overrides' },

  // Role Management
  { name: 'role.view', module: 'Role Management', description: 'View role catalog and assigned users' },
  { name: 'role.create', module: 'Role Management', description: 'Create new custom roles' },
  { name: 'role.edit', module: 'Role Management', description: 'Edit existing custom role metadata' },
  { name: 'role.delete', module: 'Role Management', description: 'Delete custom roles' },

  // Permission Management
  { name: 'permission.view', module: 'Permission Management', description: 'View permission matrix' },
  { name: 'permission.assign', module: 'Permission Management', description: 'Assign permissions to roles' },
  { name: 'permission.revoke', module: 'Permission Management', description: 'Revoke permissions from roles' },

  // System Settings and Audit Logs
  { name: 'settings.view', module: 'System Settings', description: 'View global corporate configuration' },
  { name: 'settings.manage', module: 'System Settings', description: 'Update system settings and security preferences' },
  { name: 'logs.audit.view', module: 'Audit Logs', description: 'View security audit trail and login logs' }
];

/**
 * Default role permission mappings
 */
const DEFAULT_HR_PERMISSIONS = [
  'dashboard.view',
  'employee.view',
  'employee.view.self',
  'employee.create',
  'employee.update',
  'employee.export',
  'attendance.view',
  'attendance.view.self',
  'attendance.check_in',
  'attendance.check_out',
  'attendance.manual.override',
  'attendance.correction.approve',
  'attendance.export',
  'leave.view',
  'leave.view.self',
  'leave.apply',
  'leave.approve',
  'leave.reject',
  'holiday.view',
  'holiday.create',
  'holiday.update',
  'holiday.sync',
  'payroll.view',
  'payroll.view.self',
  'payroll.generate',
  'payroll.update',
  'payroll.export',
  'notification.view',
  'notification.view.self',
  'notification.create',
  'notification.broadcast',
  'reports.view',
  'reports.attendance.view',
  'reports.payroll.view',
  'reports.export',
  'reports.analytics.view'
];

const DEFAULT_EMPLOYEE_PERMISSIONS = [
  'dashboard.view',
  'employee.view.self',
  'attendance.view.self',
  'attendance.check_in',
  'attendance.check_out',
  'leave.view.self',
  'leave.apply',
  'holiday.view',
  'payroll.view.self',
  'notification.view.self'
];

module.exports = {
  SYSTEM_PERMISSIONS,
  DEFAULT_HR_PERMISSIONS,
  DEFAULT_EMPLOYEE_PERMISSIONS
};
