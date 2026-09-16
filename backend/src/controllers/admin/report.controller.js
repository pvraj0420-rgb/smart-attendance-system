const { Attendance, Employee, Department, Branch, Shift, Leave, Payroll } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');
const { Op } = require('sequelize');

const getAttendanceReport = async (req, res, next) => {
  try {
    const { startDate, endDate, departmentId, branchId } = req.query;
    const where = {};
    if (startDate && endDate) {
      where.attendance_date = { [Op.between]: [startDate, endDate] };
    }

    const attendances = await Attendance.findAll({
      where,
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [{ model: Department, as: 'department' }, { model: Branch, as: 'branch' }]
        }
      ],
      order: [['attendance_date', 'DESC']]
    });

    const total = attendances.length || 1;
    const presentCount = attendances.filter(a => String(a.status || '').toLowerCase() === 'present').length;
    const lateCount = attendances.filter(a => String(a.status || '').toLowerCase() === 'late').length;
    const absentCount = attendances.filter(a => String(a.status || '').toLowerCase() === 'absent').length;
    const wfhCount = attendances.filter(a => {
      const s = String(a.status || '').toLowerCase();
      return s.includes('home') || s === 'wfh';
    }).length;

    const summary = {
      totalRecords: attendances.length,
      presentCount,
      lateCount,
      absentCount,
      wfhCount,
      averageAttendanceRate: `${Math.round(((presentCount + lateCount) / total) * 100)}%`
    };

    return successResponse(res, 'Attendance report generated', {
      summary,
      records: attendances
    });
  } catch (error) {
    next(error);
  }
};

const getDailyReport = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const records = await Attendance.findAll({
      where: { attendance_date: date },
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }]
    });
    return successResponse(res, `Daily attendance report for ${date}`, records);
  } catch (error) {
    next(error);
  }
};

const getWeeklyReport = async (req, res, next) => {
  try {
    const today = new Date();
    const past7Days = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const records = await Attendance.findAll({
      where: { attendance_date: { [Op.gte]: past7Days } },
      include: [{ model: Employee, as: 'employee' }]
    });
    return successResponse(res, 'Weekly attendance report', records);
  } catch (error) {
    next(error);
  }
};

const getMonthlyReport = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const month = req.query.month || String(new Date().getMonth() + 1).padStart(2, '0');
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const end = `${year}-${String(month).padStart(2, '0')}-31`;

    const records = await Attendance.findAll({
      where: { attendance_date: { [Op.between]: [start, end] } },
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }]
    });
    return successResponse(res, `Monthly attendance report for ${month}/${year}`, records);
  } catch (error) {
    next(error);
  }
};

const getYearlyReport = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const start = `${year}-01-01`;
    const end = `${year}-12-31`;

    const records = await Attendance.findAll({
      where: { attendance_date: { [Op.between]: [start, end] } },
      include: [{ model: Employee, as: 'employee' }]
    });
    return successResponse(res, `Yearly attendance report for ${year}`, records);
  } catch (error) {
    next(error);
  }
};

const getLateReport = async (req, res, next) => {
  try {
    const records = await Attendance.findAll({
      where: { status: 'Late' },
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }],
      order: [['attendance_date', 'DESC']]
    });
    return successResponse(res, 'Late arrivals report', records);
  } catch (error) {
    next(error);
  }
};

const getAbsentReport = async (req, res, next) => {
  try {
    const records = await Attendance.findAll({
      where: { status: 'Absent' },
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }],
      order: [['attendance_date', 'DESC']]
    });
    return successResponse(res, 'Absence report', records);
  } catch (error) {
    next(error);
  }
};

const getLeaveReport = async (req, res, next) => {
  try {
    const leaves = await Leave.findAll({
      include: [{ model: Employee, as: 'employee' }],
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'Leaves report', leaves);
  } catch (error) {
    next(error);
  }
};

const getOvertimeReport = async (req, res, next) => {
  try {
    const records = await Attendance.findAll({
      where: { overtime_hours: { [Op.gt]: 0 } },
      include: [{ model: Employee, as: 'employee' }],
      order: [['overtime_hours', 'DESC']]
    });
    return successResponse(res, 'Overtime report', records);
  } catch (error) {
    next(error);
  }
};

const getMissingCheckoutReport = async (req, res, next) => {
  try {
    const records = await Attendance.findAll({
      where: {
        check_in: { [Op.ne]: '--' },
        [Op.or]: [{ check_out: '--' }, { check_out: null }]
      },
      include: [{ model: Employee, as: 'employee' }]
    });
    return successResponse(res, 'Missing checkout report', records);
  } catch (error) {
    next(error);
  }
};

const getDepartmentReport = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const depts = await Department.findAll({
      where: { status: 'ACTIVE' },
      include: [{ model: Employee, as: 'employees' }]
    });

    const todayAttendances = await Attendance.findAll({
      where: { attendance_date: today }
    });

    const report = depts.map(d => {
      const deptEmployees = d.employees || [];
      const totalStaff = deptEmployees.length;
      const deptEmpIds = deptEmployees.map(e => e.id);

      const presentToday = todayAttendances.filter(a => deptEmpIds.includes(a.employee_id) && (a.status === 'Present' || a.status === 'Late' || a.status === 'Work From Home')).length;
      const lateToday = todayAttendances.filter(a => deptEmpIds.includes(a.employee_id) && a.status === 'Late').length;

      const attendanceRate = totalStaff > 0 ? parseFloat(((presentToday / totalStaff) * 100).toFixed(1)) : 0;
      const lateRate = totalStaff > 0 ? parseFloat(((lateToday / totalStaff) * 100).toFixed(1)) : 0;

      return {
        id: d.id,
        department: d.name,
        totalStaff,
        presentToday,
        attendanceRate,
        lateRate
      };
    });

    return successResponse(res, 'Department performance report', report);
  } catch (error) {
    next(error);
  }
};

const getEmployeeReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const records = await Attendance.findAll({
      where: { employee_id: id },
      order: [['attendance_date', 'DESC']]
    });
    return successResponse(res, `Employee ${id} attendance report`, records);
  } catch (error) {
    next(error);
  }
};

const exportReport = async (req, res, next) => {
  try {
    const { format = 'csv' } = req.query;
    return successResponse(res, `Report ready for download in ${format.toUpperCase()} format`, {
      downloadUrl: `/api/reports/download?format=${format}`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAttendanceReport,
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getYearlyReport,
  getLateReport,
  getAbsentReport,
  getLeaveReport,
  getOvertimeReport,
  getMissingCheckoutReport,
  getDepartmentReport,
  getEmployeeReport,
  exportReport
};
