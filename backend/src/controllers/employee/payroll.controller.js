const { Payroll, Employee } = require('../../models');
const { successResponse } = require('../../utils/response');

const getMyPayroll = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }
    const payrolls = await Payroll.findAll({
      where: { employee_id: employeeId },
      include: [{ model: Employee, as: 'employee' }],
      order: [['id', 'DESC']]
    });

    return successResponse(res, 'My payslips retrieved', payrolls);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyPayroll
};
