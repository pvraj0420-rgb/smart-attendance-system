const { Payroll, Employee, Department, Attendance, Leave } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllPayroll = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const where = {};
    if (month) where.month = month;
    if (year) where.year = year;

    const payrolls = await Payroll.findAll({
      where,
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [{ model: Department, as: 'department' }]
        }
      ],
      order: [['id', 'DESC']]
    });

    const formatted = payrolls.map(p => ({
      id: p.id,
      employee_id: p.employee_id,
      employee_name: p.employee ? `${p.employee.first_name} ${p.employee.last_name}` : 'Unknown',
      employee_code: p.employee?.employee_code || 'N/A',
      avatar: p.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.employee?.first_name || 'E')}&background=2563eb&color=fff`,
      department: p.employee?.department?.name || 'General',
      month: p.month,
      year: p.year,
      basic_salary: parseFloat(p.basic_salary),
      present_days: p.present_days,
      absent_days: p.absent_days,
      overtime_hours: p.overtime_hours,
      overtime_amount: parseFloat(p.overtime_amount),
      bonus: parseFloat(p.bonus),
      leave_deduction: parseFloat(p.leave_deduction),
      late_penalty: parseFloat(p.late_penalty),
      other_deduction: parseFloat(p.other_deduction),
      net_salary: parseFloat(p.net_salary),
      payment_method: p.payment_method,
      status: p.status
    }));

    return successResponse(res, 'Payroll records retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const generateMonthlyPayroll = async (req, res, next) => {
  try {
    const { month, year } = req.body;
    const targetMonth = month || 'May';
    const targetYear = year || 2026;

    const employees = await Employee.findAll({ where: { status: 'ACTIVE' } });
    let createdCount = 0;

    for (const emp of employees) {
      const basic = parseFloat(emp.salary) || 50000.00;
      const bonus = 2000.00;
      const overtime = 1200.00;
      const deduction = 500.00;
      const net = basic + bonus + overtime - deduction;

      await Payroll.findOrCreate({
        where: { employee_id: emp.id, month: targetMonth, year: targetYear },
        defaults: {
          employee_id: emp.id,
          month: targetMonth,
          year: targetYear,
          basic_salary: basic,
          present_days: 22,
          absent_days: 0,
          late_days: 1,
          overtime_hours: 3.0,
          overtime_amount: overtime,
          bonus,
          leave_deduction: 0.00,
          late_penalty: 250.00,
          other_deduction: 250.00,
          net_salary: net,
          status: 'Generated'
        }
      });
      createdCount++;
    }

    return successResponse(res, `Generated monthly payroll for ${createdCount} employees`, { month: targetMonth, year: targetYear });
  } catch (error) {
    next(error);
  }
};

const updatePayrollStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Approved, Paid

    const payroll = await Payroll.findByPk(id);
    if (!payroll) return errorResponse(res, 'Payroll record not found', 404);

    await payroll.update({ status: status || 'Paid' });
    return successResponse(res, `Payroll status updated to ${status}`, payroll);
  } catch (error) {
    next(error);
  }
};

const createPayroll = async (req, res, next) => {
  try {
    const { employee_id, month, year, basic_salary, bonus, overtime_amount, leave_deduction, late_penalty, other_deduction, net_salary, status, payment_method } = req.body;
    if (!employee_id || !month || !year || basic_salary === undefined) {
      return errorResponse(res, 'Employee ID, month, year, and basic salary are required', 400);
    }

    const calculatedNet = (parseFloat(basic_salary) || 0) + (parseFloat(bonus) || 0) + (parseFloat(overtime_amount) || 0) - ((parseFloat(leave_deduction) || 0) + (parseFloat(late_penalty) || 0) + (parseFloat(other_deduction) || 0));

    const payroll = await Payroll.create({
      employee_id,
      month,
      year: parseInt(year, 10),
      basic_salary,
      bonus: bonus || 0,
      overtime_amount: overtime_amount || 0,
      leave_deduction: leave_deduction || 0,
      late_penalty: late_penalty || 0,
      other_deduction: other_deduction || 0,
      net_salary: net_salary || calculatedNet,
      payment_method: payment_method || 'Direct Bank Deposit',
      status: status || 'Generated'
    });

    return successResponse(res, 'Payroll created successfully', payroll, 201);
  } catch (error) {
    next(error);
  }
};

const updatePayroll = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payroll = await Payroll.findByPk(id);
    if (!payroll) return errorResponse(res, 'Payroll record not found', 404);

    await payroll.update(req.body);
    return successResponse(res, 'Payroll updated successfully', payroll);
  } catch (error) {
    next(error);
  }
};

const getPayslipById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payroll = await Payroll.findByPk(id, {
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }]
    });
    if (!payroll) return errorResponse(res, 'Payroll record not found', 404);

    return successResponse(res, 'Payslip details retrieved', payroll);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPayroll,
  generateMonthlyPayroll,
  updatePayrollStatus,
  createPayroll,
  updatePayroll,
  getPayslipById
};

