const { Leave, LeaveType, Employee } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getMyLeaves = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id || 2;
    const leaves = await Leave.findAll({
      where: { employee_id: employeeId },
      include: [{ model: LeaveType, as: 'leaveType' }],
      order: [['id', 'DESC']]
    });

    const leaveBalances = {
      casual: { total: 12, used: 2, remaining: 10 },
      sick: { total: 10, used: 2, remaining: 8 },
      earned: { total: 18, used: 0, remaining: 18 },
      unpaid: { total: 30, used: 0, remaining: 30 }
    };

    return successResponse(res, 'My leaves retrieved', {
      leaves,
      balances: leaveBalances
    });
  } catch (error) {
    next(error);
  }
};

const applyLeave = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id || 2;
    const { leave_type_id, start_date, end_date, total_days, reason } = req.body;

    if (!leave_type_id || !start_date || !end_date || !reason) {
      return errorResponse(res, 'All leave details and reason are required', 400);
    }

    const newLeave = await Leave.create({
      employee_id: employeeId,
      leave_type_id: parseInt(leave_type_id),
      start_date,
      end_date,
      total_days: total_days || 1,
      reason,
      status: 'Pending'
    });

    return successResponse(res, 'Leave application submitted successfully', newLeave, 201);
  } catch (error) {
    next(error);
  }
};

const cancelLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employeeId = req.user?.employee_id || 2;
    const leave = await Leave.findOne({ where: { id, employee_id: employeeId } });

    if (!leave) {
      return errorResponse(res, 'Leave not found', 404);
    }
    if (leave.status !== 'Pending') {
      return errorResponse(res, 'Only pending leave applications can be cancelled', 400);
    }

    leave.status = 'Cancelled';
    await leave.save();

    return successResponse(res, 'Leave application cancelled successfully', leave);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyLeaves,
  applyLeave,
  cancelLeave
};

