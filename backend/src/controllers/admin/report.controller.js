const { Attendance, Employee, Department, Branch, Shift, Leave, Payroll, AuditLog } = require('../../models');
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

    let totalMinutes = 0;
    let completedCount = 0;
    attendances.forEach(a => {
      if (a.working_hours && a.working_hours !== 'In Progress' && a.working_hours !== '--') {
        const match = String(a.working_hours).match(/(\d+)h\s*(\d*)m?/);
        if (match) {
          const h = parseInt(match[1], 10) || 0;
          const m = parseInt(match[2], 10) || 0;
          totalMinutes += (h * 60 + m);
          completedCount++;
        } else {
          const num = parseFloat(a.working_hours);
          if (!isNaN(num) && num > 0) {
            totalMinutes += Math.round(num * 60);
            completedCount++;
          }
        }
      }
    });

    const avgMinutes = completedCount > 0 ? Math.round(totalMinutes / completedCount) : 0;
    const avgH = Math.floor(avgMinutes / 60);
    const avgM = avgMinutes % 60;
    const avgWorkingHours = `${avgH}h ${avgM.toString().padStart(2, '0')}m`;

    const summary = {
      totalRecords: attendances.length,
      presentCount,
      lateCount,
      absentCount,
      wfhCount,
      presentRate: `${((presentCount / total) * 100).toFixed(1)}%`,
      absentRate: `${((absentCount / total) * 100).toFixed(1)}%`,
      lateRate: `${((lateCount / total) * 100).toFixed(1)}%`,
      wfhRate: `${((wfhCount / total) * 100).toFixed(1)}%`,
      averageAttendanceRate: `${Math.round(((presentCount + lateCount) / total) * 100)}%`,
      avgWorkingHours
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
    const { format = 'csv', startDate, endDate } = req.query;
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
          include: [{ model: Department, as: 'department' }]
        }
      ],
      order: [['attendance_date', 'DESC']]
    });

    if (format === 'csv') {
      const headers = ['Date', 'Employee Code', 'Employee Name', 'Department', 'Check In', 'Check Out', 'Status', 'Working Hours', 'Remarks'];
      const rows = attendances.map(a => [
        `"${a.attendance_date || ''}"`,
        `"${a.employee?.employee_code || ''}"`,
        `"${a.employee ? `${a.employee.first_name} ${a.employee.last_name}` : ''}"`,
        `"${a.employee?.department?.name || ''}"`,
        `"${a.check_in || ''}"`,
        `"${a.check_out || ''}"`,
        `"${a.status || ''}"`,
        `"${a.working_hours || ''}"`,
        `"${(a.remarks || '').replace(/"/g, '""')}"`
      ]);
      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="attendance_report_${Date.now()}.csv"`);
      return res.send(csvContent);
    }

    return successResponse(res, `Report data ready in ${format.toUpperCase()} format`, {
      format,
      count: attendances.length,
      records: attendances
    });
  } catch (error) {
    next(error);
  }
};

const importAttendanceReport = async (req, res, next) => {
  try {
    const records = Array.isArray(req.body.records) ? req.body.records : [];
    if (records.length === 0) {
      return errorResponse(res, 'No attendance records provided for import', 400);
    }

    // Cache all employees for fast code/email/id lookup
    const allEmployees = await Employee.findAll({
      attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email']
    });
    const empByCode = new Map();
    const empByEmail = new Map();
    const empById = new Map();
    allEmployees.forEach(e => {
      if (e.employee_code) empByCode.set(e.employee_code.toLowerCase().trim(), e);
      if (e.email) empByEmail.set(e.email.toLowerCase().trim(), e);
      empById.set(e.id, e);
    });

    const imported = [];
    const skipped = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const identifier = String(row.employee_code || row.email || row.employee_id || '').trim().toLowerCase();
      const emp = empByCode.get(identifier) || empByEmail.get(identifier) || empById.get(Number(identifier));

      if (!emp) {
        skipped.push({ row: i + 1, reason: `Employee not found: "${row.employee_code || row.email || row.employee_id}"` });
        continue;
      }

      const date = row.attendance_date || new Date().toISOString().split('T')[0];
      const checkIn = row.check_in || '09:00:00 AM';
      const checkOut = row.check_out || '06:00:00 PM';
      const status = row.status || 'Present';
      const remarks = row.remarks || row.notes || 'Imported via Admin Portal';

      let workingHours = row.working_hours;
      if (!workingHours && checkIn && checkOut && checkOut !== '--') {
        const dIn = new Date(`1970-01-01 ${checkIn}`);
        const dOut = new Date(`1970-01-01 ${checkOut}`);
        if (!isNaN(dIn.getTime()) && !isNaN(dOut.getTime()) && dOut > dIn) {
          const diffMins = Math.round((dOut - dIn) / 60000);
          const h = Math.floor(diffMins / 60);
          const m = diffMins % 60;
          workingHours = `${h}h ${m.toString().padStart(2, '0')}m`;
        } else {
          workingHours = '8h 00m';
        }
      }

      let att = await Attendance.findOne({
        where: { employee_id: emp.id, attendance_date: date }
      });

      if (att) {
        await att.update({
          check_in: checkIn,
          check_out: checkOut,
          status,
          working_hours: workingHours,
          remarks
        });
      } else {
        att = await Attendance.create({
          employee_id: emp.id,
          attendance_date: date,
          check_in: checkIn,
          check_out: checkOut,
          status,
          working_hours: workingHours,
          attendance_method: 'manual',
          remarks
        });
      }

      imported.push({
        id: att.id,
        employee_code: emp.employee_code,
        employee_name: `${emp.first_name} ${emp.last_name}`,
        date,
        status
      });
    }

    if (AuditLog) {
      await AuditLog.create({
        user_id: req.user?.id || 1,
        action: 'IMPORT_ATTENDANCE',
        table_name: 'attendances',
        description: `Bulk imported ${imported.length} attendance records`,
        ip_address: req.ip || '127.0.0.1'
      }).catch(err => console.error('AuditLog error:', err));
    }

    return successResponse(res, `Successfully imported ${imported.length} attendance records`, {
      importedCount: imported.length,
      skippedCount: skipped.length,
      imported,
      skipped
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
  exportReport,
  importAttendanceReport
};
