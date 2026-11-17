const sequelize = require('../config/database');

const Role = require('./Role');
const Permission = require('./Permission');
const RolePermission = require('./RolePermission');
const UserPermission = require('./UserPermission');
const User = require('./User');
const Department = require('./Department');
const Designation = require('./Designation');
const Branch = require('./Branch');
const Shift = require('./Shift');
const Employee = require('./Employee');
const Attendance = require('./Attendance');
const AttendanceLog = require('./AttendanceLog');
const AttendanceCorrection = require('./AttendanceCorrection');
const LeaveType = require('./LeaveType');
const Leave = require('./Leave');
const Holiday = require('./Holiday');
const Payroll = require('./Payroll');
const Notification = require('./Notification');
const Announcement = require('./Announcement');
const EmployeeDocument = require('./EmployeeDocument');
const RFIDCard = require('./RFIDCard');
const QRToken = require('./QRToken');
const Setting = require('./Setting');
const AuditLog = require('./AuditLog');
const LoginLog = require('./LoginLog');
const LegalPage = require('./LegalPage');
const SupportFaq = require('./SupportFaq');
const SupportTicket = require('./SupportTicket');

// === ASSOCIATIONS (Sections 60 & 61) ===

// 1. Roles & Permissions (Many-to-Many)
Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'role_id', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permission_id', as: 'roles' });
RolePermission.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
RolePermission.belongsTo(Permission, { foreignKey: 'permission_id', as: 'permission' });

// 1b. User Permissions Overrides (ALLOW / DENY)
User.hasMany(UserPermission, { foreignKey: 'user_id', as: 'user_permissions' });
UserPermission.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Permission.hasMany(UserPermission, { foreignKey: 'permission_id', as: 'user_permissions' });
UserPermission.belongsTo(Permission, { foreignKey: 'permission_id', as: 'permission' });
UserPermission.belongsTo(User, { foreignKey: 'granted_by', as: 'granter' });

// 2. Roles & Users
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role_details' });

// 3. User <-> Employee
User.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });
Employee.hasOne(User, { foreignKey: 'employee_id', as: 'user' });

// 4. Department <-> Employees
Department.hasMany(Employee, { foreignKey: 'department_id', as: 'employees' });
Employee.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// 5. Department <-> Designations
Department.hasMany(Designation, { foreignKey: 'department_id', as: 'designations' });
Designation.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// 6. Designation <-> Employees
Designation.hasMany(Employee, { foreignKey: 'designation_id', as: 'employees' });
Employee.belongsTo(Designation, { foreignKey: 'designation_id', as: 'designation' });

// 7. Branch <-> Employees & QR Tokens
Branch.hasMany(Employee, { foreignKey: 'branch_id', as: 'employees' });
Employee.belongsTo(Branch, { foreignKey: 'branch_id', as: 'branch' });
Branch.hasMany(QRToken, { foreignKey: 'branch_id', as: 'qr_tokens' });
QRToken.belongsTo(Branch, { foreignKey: 'branch_id', as: 'branch' });

// 8. Shift <-> Employees
Shift.hasMany(Employee, { foreignKey: 'shift_id', as: 'employees' });
Employee.belongsTo(Shift, { foreignKey: 'shift_id', as: 'shift' });

// 9. Employee Self-referential Manager
Employee.belongsTo(Employee, { foreignKey: 'manager_id', as: 'manager' });
Employee.hasMany(Employee, { foreignKey: 'manager_id', as: 'subordinates' });

// 10. Employee <-> Attendance & Logs
Employee.hasMany(Attendance, { foreignKey: 'employee_id', as: 'attendances' });
Attendance.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

Attendance.hasMany(AttendanceLog, { foreignKey: 'attendance_id', as: 'logs' });
AttendanceLog.belongsTo(Attendance, { foreignKey: 'attendance_id', as: 'attendance' });
Employee.hasMany(AttendanceLog, { foreignKey: 'employee_id', as: 'attendance_logs' });
AttendanceLog.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

// 11. Attendance Corrections
Employee.hasMany(AttendanceCorrection, { foreignKey: 'employee_id', as: 'corrections' });
AttendanceCorrection.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });
Attendance.hasMany(AttendanceCorrection, { foreignKey: 'attendance_id', as: 'corrections' });
AttendanceCorrection.belongsTo(Attendance, { foreignKey: 'attendance_id', as: 'attendance' });
AttendanceCorrection.belongsTo(User, { foreignKey: 'reviewed_by', as: 'reviewer' });

// 12. Employee <-> Leaves & LeaveTypes
Employee.hasMany(Leave, { foreignKey: 'employee_id', as: 'leaves' });
Leave.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });
LeaveType.hasMany(Leave, { foreignKey: 'leave_type_id', as: 'leaves' });
Leave.belongsTo(LeaveType, { foreignKey: 'leave_type_id', as: 'leaveType' });
Leave.belongsTo(User, { foreignKey: 'approved_by', as: 'approver' });

// 13. Employee <-> Payroll
Employee.hasMany(Payroll, { foreignKey: 'employee_id', as: 'payrolls' });
Payroll.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

// 14. Employee <-> Employee Documents
Employee.hasMany(EmployeeDocument, { foreignKey: 'employee_id', as: 'documents' });
EmployeeDocument.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

// 15. Employee <-> RFID Cards
Employee.hasMany(RFIDCard, { foreignKey: 'employee_id', as: 'rfid_cards' });
RFIDCard.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });

// 16. User <-> Notifications, Announcements & Logs
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Announcement, { foreignKey: 'created_by', as: 'announcements' });
Announcement.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'audit_logs' });
AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(LoginLog, { foreignKey: 'user_id', as: 'login_logs' });
LoginLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

const models = {
  Role,
  Permission,
  RolePermission,
  UserPermission,
  User,
  Department,
  Designation,
  Branch,
  Shift,
  Employee,
  Attendance,
  AttendanceLog,
  AttendanceCorrection,
  LeaveType,
  Leave,
  Holiday,
  Payroll,
  Notification,
  Announcement,
  EmployeeDocument,
  RFIDCard,
  QRToken,
  Setting,
  AuditLog,
  LoginLog,
  LegalPage,
  SupportFaq,
  SupportTicket
};

// Legal & Support Associations
LegalPage.belongsTo(User, { foreignKey: 'updated_by', as: 'editor' });
SupportTicket.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
SupportTicket.belongsTo(Employee, { foreignKey: 'employee_id', as: 'employee' });
User.hasMany(SupportTicket, { foreignKey: 'user_id', as: 'support_tickets' });

// Polyfill findById and findByPk on Sequelize models for seamless compatibility
Object.values(models).forEach(model => {
  if (model) {
    if (!model.findByPk) {
      model.findByPk = function(id, options) {
        return this.findOne(Object.assign({ where: { id } }, options));
      };
    }
    if (!model.findById) {
      model.findById = function(id, options) {
        return this.findByPk(id, options);
      };
    }
  }
});

module.exports = {
  sequelize,
  ...models
};
