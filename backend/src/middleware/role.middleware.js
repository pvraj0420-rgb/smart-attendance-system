const { errorResponse } = require('../utils/response');

/**
 * Super Admin Only Access (System Settings, Audit Logs, Master Configurations)
 */
const requireSuperAdmin = (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const roleName = String(req.user?.role_details?.name || '').toLowerCase();
  const isSuperAdmin =
    role === 'admin' ||
    role === 'super_admin' ||
    roleName === 'admin' ||
    roleName === 'super_admin';

  if (!req.user || !isSuperAdmin) {
    return errorResponse(res, 'Forbidden: Super Admin access required for system configurations & security audit logs.', 403);
  }
  next();
};

/**
 * HR & Admin Access (Employees, Attendance, Leaves, Holidays, Payroll, Reports)
 */
const requireHR = (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const roleName = String(req.user?.role_details?.name || '').toLowerCase();
  const hasHRAccess =
    role === 'admin' ||
    role === 'super_admin' ||
    role === 'hr_admin' ||
    role === 'admin_hr' ||
    role === 'hr_manager' ||
    role === 'hr' ||
    roleName === 'admin' ||
    roleName === 'hr_admin' ||
    req.user?.role_id === 1 ||
    req.user?.role_id === 3;

  if (!req.user || !hasHRAccess) {
    return errorResponse(res, 'Forbidden: HR or Admin access required.', 403);
  }
  next();
};

/**
 * Backwards compatible alias for requireHR
 */
const requireAdmin = requireHR;

/**
 * Employee Self-Service Access (Attendance Punch, My Leaves, My Payslips, My Profile)
 */
const requireEmployee = (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const isEmployee =
    role === 'employee' ||
    role === 'manager' ||
    role === 'hr_admin' ||
    role === 'admin' ||
    role === 'super_admin' ||
    req.user?.role_id !== undefined;

  if (!req.user || !isEmployee) {
    return errorResponse(res, 'Forbidden: Employee access required.', 403);
  }
  next();
};

/**
 * Flexible Multi-Role Middleware
 */
const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    const userRole = String(req.user?.role || '').toLowerCase();
    const normalized = allowedRoles.map(r => String(r).toLowerCase());

    if (!req.user || !normalized.includes(userRole)) {
      return errorResponse(res, `Forbidden: Requires one of following roles [${allowedRoles.join(', ')}]`, 403);
    }
    next();
  };
};

module.exports = {
  requireSuperAdmin,
  requireHR,
  requireAdmin,
  requireEmployee,
  requireRole
};
