const { errorResponse } = require('../utils/response');

const requireAdmin = (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const isAdmin = role === 'admin' || role === 'hr_admin' || role === 'admin_hr' || role === 'super_admin' || req.user?.role_id === 1 || req.user?.role_id === 3;

  if (!req.user || !isAdmin) {
    return errorResponse(res, 'Forbidden: Admin / HR access required.', 403);
  }
  next();
};

const requireEmployee = (req, res, next) => {
  const role = String(req.user?.role || '').toLowerCase();
  const isEmployee = role === 'employee' || role === 'manager' || role === 'hr_admin' || role === 'admin' || req.user?.role_id !== undefined;

  if (!req.user || !isEmployee) {
    return errorResponse(res, 'Forbidden: Employee access required.', 403);
  }
  next();
};

module.exports = {
  requireAdmin,
  requireEmployee
};
