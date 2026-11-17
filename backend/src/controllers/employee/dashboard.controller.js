const { Attendance, Leave, Holiday, Employee, Branch, Shift, LeaveType } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');
const { Op } = require('sequelize');
const holidayService = require('../../services/holidayService');

const getEmployeeDashboard = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    const employee = await Employee.findByPk(employeeId, {
      include: [
        { model: Branch, as: 'branch' },
        { model: Shift, as: 'shift' }
      ]
    });

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    const todayAttendance = await Attendance.findOne({
      where: { employee_id: employeeId, attendance_date: today }
    });

    const recentAttendance = await Attendance.findAll({
      where: { employee_id: employeeId },
      order: [['attendance_date', 'DESC']],
      limit: 7
    });

    const leaves = await Leave.findAll({
      where: { employee_id: employeeId },
      include: [{ model: LeaveType, as: 'leaveType' }],
      order: [['id', 'DESC']]
    });

    // Make sure holidays for current year are fetched
    const allHolidays = await holidayService.getHolidaysForYear(now.getFullYear());
    const upcomingHolidays = allHolidays.filter(h => (h.holiday_date || h.date) >= today).slice(0, 4);

    // Calculate dynamic month statistics
    const monthRecords = await Attendance.findAll({
      where: {
        employee_id: employeeId,
        attendance_date: { [Op.gte]: startOfMonth }
      }
    });

    const presentDaysThisMonth = monthRecords.filter(r => r.status === 'Present' || r.status === 'Work From Home').length;
    const lateDaysThisMonth = monthRecords.filter(r => r.status === 'Late').length;

    // Leave balance calculation (Total allowance across leave types - approved leaves taken this year)
    const leaveTypes = await LeaveType.findAll({ where: { status: 'ACTIVE' } });
    const totalAllowed = leaveTypes.reduce((sum, lt) => sum + (lt.default_days || 0), 0);
    const usedLeaves = leaves
      .filter(l => l.status === 'Approved')
      .reduce((sum, l) => sum + (l.total_days || 0), 0);
    const leaveBalance = Math.max(0, totalAllowed - usedLeaves);

    // Working hours sum for this month
    let totalMinutes = 0;
    monthRecords.forEach(r => {
      if (r.working_hours && typeof r.working_hours === 'string' && r.working_hours.includes('h')) {
        const parts = r.working_hours.split('h');
        const hours = parseInt(parts[0], 10) || 0;
        const mins = parseInt((parts[1] || '').replace('m', '').trim(), 10) || 0;
        totalMinutes += (hours * 60) + mins;
      } else if (r.status === 'Present' || r.status === 'Work From Home') {
        totalMinutes += 480; // 8 hours default per present day
      }
    });
    const workedHours = Math.floor(totalMinutes / 60);
    const workedMins = totalMinutes % 60;
    const workingHoursThisMonth = `${workedHours}h ${String(workedMins).padStart(2, '0')}m`;

    const stats = {
      presentDaysThisMonth,
      lateDaysThisMonth,
      leaveBalance,
      workingHoursThisMonth,
      todayStatus: todayAttendance ? todayAttendance.status : 'Not Punched',
      checkInTime: todayAttendance?.check_in || null,
      checkOutTime: todayAttendance?.check_out || null
    };

    return successResponse(res, 'Employee dashboard retrieved', {
      employee: {
        id: employee.id,
        name: `${employee.first_name} ${employee.last_name}`,
        code: employee.employee_code,
        email: employee.email,
        branch: employee.branch?.name || null,
        branch_latitude: employee.branch?.latitude ? parseFloat(employee.branch.latitude) : null,
        branch_longitude: employee.branch?.longitude ? parseFloat(employee.branch.longitude) : null,
        geofence_radius: employee.branch?.geofence_radius || 300,
        shift: employee.shift?.name ? `${employee.shift.name} (${employee.shift.start_time} - ${employee.shift.end_time})` : null,
        attendance_pin: employee.attendance_pin || null,
        rfid_card_number: employee.rfid_card_number || null,
        attendance_policy: employee.attendance_policy || 'OFFICE',
        remote_allowed: Boolean(employee.remote_allowed)
      },
      stats,
      todayAttendance,
      recentAttendance,
      leaves,
      upcomingHolidays
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployeeDashboard
};
