const { AuditLog, LoginLog, User } = require('../../models');
const { successResponse } = require('../../utils/response');

const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.findAll({
      order: [['id', 'DESC']],
      limit: 100
    });
    return successResponse(res, 'Audit logs retrieved', logs);
  } catch (error) {
    next(error);
  }
};

const getLoginLogs = async (req, res, next) => {
  try {
    const logs = await LoginLog.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'role'] }],
      order: [['id', 'DESC']],
      limit: 100
    });
    return successResponse(res, 'Login history logs retrieved', logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAuditLogs,
  getLoginLogs
};
