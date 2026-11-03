const { errorResponse } = require('../utils/response');
const permissionService = require('../services/permissionService');

/**
 * Granular Dynamic Permission Check Middleware
 * Enforces the 5-tier RBAC precedence engine for a specific permission.
 */
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return errorResponse(res, 'Access denied. Authentication required.', 401);
      }

      const role = String(req.user.role || '').toLowerCase();
      const roleName = String(req.user.role_details?.name || '').toLowerCase();
      const isSuperAdmin = role === 'admin' || role === 'super_admin' || roleName === 'admin' || req.user.role_id === 3;

      // Super Admin bypass
      if (isSuperAdmin) {
        return next();
      }

      const hasPerm = await permissionService.hasPermission(req.user.id, requiredPermission);
      if (!hasPerm) {
        return errorResponse(
          res,
          `Forbidden: You lack the required permission [${requiredPermission}] to perform this action.`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if the user possesses at least one of the specified permissions
 */
const checkAnyPermission = (allowedPermissions = []) => {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return errorResponse(res, 'Access denied. Authentication required.', 401);
      }

      const role = String(req.user.role || '').toLowerCase();
      const roleName = String(req.user.role_details?.name || '').toLowerCase();
      const isSuperAdmin = role === 'admin' || role === 'super_admin' || roleName === 'admin' || req.user.role_id === 3;

      if (isSuperAdmin) {
        return next();
      }

      const hasAny = await permissionService.hasAnyPermission(req.user.id, allowedPermissions);
      if (!hasAny) {
        return errorResponse(
          res,
          `Forbidden: Requires at least one of following permissions [${allowedPermissions.join(', ')}]`,
          403
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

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
    roleName === 'super_admin' ||
    req.user?.role_id === 3;

  if (!req.user || !isSuperAdmin) {
    return errorResponse(res, 'Forbidden: Super Admin access required.', 403);
  }
  next();
};

/**
 * HR & Admin Access (Employees, Attendance, Leaves, Holidays, Payroll, Reports)
 * Supports default roles AND custom administrative roles possessing management permissions.
 */
const requireHR = async (req, res, next) => {
  if (!req.user || !req.user.id) {
    return errorResponse(res, 'Access denied. Authentication required.', 401);
  }

  const role = String(req.user?.role || '').toLowerCase();
  const roleName = String(req.user?.role_details?.name || '').toLowerCase();
  const isDefaultAdminOrHR =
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

  if (isDefaultAdminOrHR) {
    return next();
  }

  // Allow custom roles if they have any operational HR/admin permission
  const userPerms = await permissionService.getEffectivePermissions(req.user.id);
  const selfServicePerms = new Set([
    'employee.view.self',
    'attendance.view.self',
    'attendance.check_in',
    'attendance.check_out',
    'leave.view.self',
    'leave.apply',
    'payroll.view.self',
    'notification.view.self',
    'holiday.view'
  ]);
  const hasManagementPermission = userPerms.some(p =>
    !selfServicePerms.has(p) && (
      p.startsWith('employee.') ||
      p.startsWith('attendance.') ||
      p.startsWith('leave.') ||
      p.startsWith('payroll.') ||
      p.startsWith('reports.') ||
      p.startsWith('role.') ||
      p.startsWith('user.') ||
      p.startsWith('settings.')
    )
  );

  if (hasManagementPermission) {
    return next();
  }

  return errorResponse(res, 'Forbidden: Administrative or HR access required.', 403);
};

/**
 * Backwards compatible alias for requireHR
 */
const requireAdmin = requireHR;

/**
 * Employee Access
 */
const requireEmployee = (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'Access denied. Authentication required.', 401);
  }
  next();
};

/**
 * Multi-Role Middleware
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
  checkPermission,
  checkAnyPermission,
  requireSuperAdmin,
  requireHR,
  requireAdmin,
  requireEmployee,
  requireRole
};
