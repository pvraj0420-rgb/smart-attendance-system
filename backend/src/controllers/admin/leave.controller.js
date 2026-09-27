const {
  Leave,
  LeaveType,
  Employee,
  Department,
  AuditLog
} = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllLeaves = async (req, res, next) => {
  try {
    const leaves = await Leave.findAll({
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [{ model: Department, as: 'department' }]
        },
        { model: LeaveType, as: 'leaveType' }
      ],
      order: [['id', 'DESC']]
    });

    const formatted = leaves.map(lv => ({
      id: lv.id,
      employee_id: lv.employee_id,
      name: lv.employee ? `${lv.employee.first_name} ${lv.employee.last_name}` : 'Unknown',
      employee_code: lv.employee?.employee_code || 'N/A',
      avatar: lv.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(lv.employee?.first_name || 'E')}&background=2563eb&color=fff`,
      department: lv.employee?.department?.name || 'General',
      leaveType: lv.leaveType?.name || 'General Leave',
      from: lv.start_date,
      to: lv.end_date,
      total_days: lv.total_days,
      reason: lv.reason,
      status: lv.status,
      rejection_reason: lv.rejection_reason || null
    }));

    return successResponse(res, 'Leaves retrieved successfully', formatted);
  } catch (error) {
    next(error);
  }
};

const updateLeaveStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body; // Approved or Rejected

    const leave = await Leave.findByPk(id, {
      include: [{ model: Employee, as: 'employee' }]
    });

    if (!leave) {
      return errorResponse(res, 'Leave request not found', 404);
    }

    leave.status = status;
    if (status === 'Approved') {
      leave.approved_by = req.user?.id || null;
      leave.approved_at = new Date();
    } else if (status === 'Rejected') {
      leave.rejection_reason = rejection_reason || 'Not approved by HR manager';
    }

    await leave.save();

    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || 'Admin',
      action: `${status.toUpperCase()}_LEAVE`,
      module: 'LEAVES',
      description: `${status} leave for ${leave.employee?.first_name || ''} ${leave.employee?.last_name || ''} (${leave.start_date} to ${leave.end_date})`
    });

    return successResponse(res, `Leave request has been ${status}`, leave);
  } catch (error) {
    next(error);
  }
};

const getLeaveTypes = async (req, res, next) => {
  try {
    const types = await LeaveType.findAll({ where: { status: 'ACTIVE' } });
    return successResponse(res, 'Leave types retrieved', types);
  } catch (error) {
    next(error);
  }
};

const approveLeave = async (req, res, next) => {
  req.body.status = 'Approved';
  return updateLeaveStatus(req, res, next);
};

const rejectLeave = async (req, res, next) => {
  req.body.status = 'Rejected';
  return updateLeaveStatus(req, res, next);
};

module.exports = {
  getAllLeaves,
  updateLeaveStatus,
  approveLeave,
  rejectLeave,
  getLeaveTypes
};

