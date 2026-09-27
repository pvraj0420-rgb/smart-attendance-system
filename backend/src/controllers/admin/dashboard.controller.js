const {
  Employee,
  Department,
  Attendance,
  AttendanceLog,
  Leave,
  LeaveType,
  Holiday,
  AuditLog
} = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');
const { Op } = require('sequelize');
const holidayService = require('../../services/holidayService');

const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const totalEmployees = await Employee.count({ where: { status: 'ACTIVE' } });

    // Today's attendance records
    const todayRecords = await Attendance.findAll({
      where: { attendance_date: today },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [{ model: Department, as: 'department' }]
        }
      ]
    });

    const presentToday = todayRecords.filter(r => r.status === 'Present').length;
    const absentToday = todayRecords.filter(r => r.status === 'Absent').length;
    const lateToday = todayRecords.filter(r => r.status === 'Late').length;
    const workFromHome = todayRecords.filter(r => r.status === 'Work From Home').length;

    // Active approved leaves today
    const onLeave = await Leave.count({
      where: {
        status: 'Approved',
        start_date: { [Op.lte]: today },
        end_date: { [Op.gte]: today }
      }
    });

    const totalBase = totalEmployees > 0 ? totalEmployees : (todayRecords.length || 1);
    const presentPercentage = `${((presentToday / totalBase) * 100).toFixed(1)}%`;
    const absentPercentage = `${((absentToday / totalBase) * 100).toFixed(1)}%`;
    const leavePercentage = `${((onLeave / totalBase) * 100).toFixed(1)}%`;
    const latePercentage = `${((lateToday / totalBase) * 100).toFixed(1)}%`;
    const wfhPercentage = `${((workFromHome / totalBase) * 100).toFixed(1)}%`;

    // Calculate month-over-month growth dynamically
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];

    const currentMonthPunches = await Attendance.count({
      where: {
        attendance_date: { [Op.gte]: currentMonthStart },
        status: { [Op.in]: ['Present', 'Late', 'Work From Home'] }
      }
    });
    const prevMonthPunches = await Attendance.count({
      where: {
        attendance_date: { [Op.between]: [prevMonthStart, prevMonthEnd] },
        status: { [Op.in]: ['Present', 'Late', 'Work From Home'] }
      }
    });

    let growthDiff = 0;
    if (prevMonthPunches > 0) {
      growthDiff = (((currentMonthPunches - prevMonthPunches) / prevMonthPunches) * 100).toFixed(1);
    }
    const growthSymbol = Number(growthDiff) >= 0 ? '↑' : '↓';
    const totalGrowth = `${growthSymbol} ${Math.abs(growthDiff)}% vs last month`;

    const stats = {
      totalEmployees,
      totalGrowth,
      presentToday,
      presentPercentage,
      absentToday,
      absentPercentage,
      onLeave,
      leavePercentage,
      lateToday,
      latePercentage,
      workFromHome,
      wfhPercentage
    };

    // Monthly Attendance Overview (Grouped by date over the past 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const pastRecords = await Attendance.findAll({
      where: {
        attendance_date: { [Op.gte]: thirtyDaysAgo }
      },
      order: [['attendance_date', 'ASC']]
    });

    const dayMap = {};
    pastRecords.forEach(rec => {
      const dateStr = rec.attendance_date instanceof Date
        ? rec.attendance_date.toISOString().split('T')[0]
        : String(rec.attendance_date || '').split('T')[0];
      const parts = dateStr.split('-');
      const day = parts[2] || '01';
      if (!dayMap[day]) {
        dayMap[day] = { day, present: 0, absent: 0, late: 0 };
      }
      if (rec.status === 'Present') dayMap[day].present++;
      else if (rec.status === 'Absent') dayMap[day].absent++;
      else if (rec.status === 'Late') dayMap[day].late++;
    });

    let monthlyAttendance = Object.values(dayMap);
    if (monthlyAttendance.length === 0) {
      const currentDay = String(now.getDate()).padStart(2, '0');
      monthlyAttendance = [
        { day: currentDay, present: presentToday, absent: absentToday, late: lateToday }
      ];
    }

    // Attendance Status (Donut Chart)
    const attendanceStatus = [
      { name: 'Present', value: presentToday, percentage: presentPercentage, color: '#10b981' },
      { name: 'Absent', value: absentToday, percentage: absentPercentage, color: '#ef4444' },
      { name: 'On Leave', value: onLeave, percentage: leavePercentage, color: '#f59e0b' }
    ];
    if (lateToday > 0) {
      attendanceStatus.push({ name: 'Late', value: lateToday, percentage: latePercentage, color: '#8b5cf6' });
    }
    if (workFromHome > 0) {
      attendanceStatus.push({ name: 'Work From Home', value: workFromHome, percentage: wfhPercentage, color: '#06b6d4' });
    }

    // Department Attendance (Progress bars)
    const departments = await Department.findAll({
      where: { status: 'ACTIVE' },
      include: [{ model: Employee, as: 'employees' }]
    });

    const departmentColors = ['bg-blue-500', 'bg-purple-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500'];
    const departmentAttendance = departments.map((dept, idx) => {
      const deptEmpIds = (dept.employees || []).map(e => e.id);
      const totalStaff = deptEmpIds.length;
      const deptPresent = todayRecords.filter(r => deptEmpIds.includes(r.employee_id) && (r.status === 'Present' || r.status === 'Late')).length;
      const percentage = totalStaff > 0 ? parseFloat(((deptPresent / totalStaff) * 100).toFixed(1)) : 0;

      return {
        name: dept.name,
        percentage,
        color: departmentColors[idx % departmentColors.length]
      };
    });

    // Recent Activities
    const logs = await AttendanceLog.findAll({
      include: [{ model: Employee, as: 'employee' }],
      order: [['id', 'DESC']],
      limit: 6
    });

    let recentActivities = [];
    if (logs.length > 0) {
      recentActivities = logs.map(l => ({
        id: l.id,
        name: l.employee ? `${l.employee.first_name} ${l.employee.last_name}` : 'Staff Member',
        avatar: l.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(l.employee?.first_name || 'E')}&background=2563eb&color=fff`,
        action: l.punch_type === 'CHECK_IN' ? 'checked in' : 'checked out',
        time: l.punch_time || new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
    } else {
      const recentAtts = await Attendance.findAll({
        include: [{ model: Employee, as: 'employee' }],
        order: [['id', 'DESC']],
        limit: 5
      });
      recentActivities = recentAtts.map(a => ({
        id: a.id,
        name: a.employee ? `${a.employee.first_name} ${a.employee.last_name}` : 'Staff Member',
        avatar: a.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(a.employee?.first_name || 'E')}&background=2563eb&color=fff`,
        action: a.check_out && a.check_out !== '--' ? 'checked out' : 'checked in',
        time: a.check_out && a.check_out !== '--' ? a.check_out : (a.check_in || '--')
      }));
    }

    // Recent Attendance table
    const recentAttList = await Attendance.findAll({
      include: [{ model: Employee, as: 'employee' }],
      order: [['id', 'DESC']],
      limit: 7
    });

    const recentAttendance = recentAttList.map(a => ({
      id: a.id,
      name: a.employee ? `${a.employee.first_name} ${a.employee.last_name}` : 'Staff Member',
      avatar: a.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(a.employee?.first_name || 'E')}&background=2563eb&color=fff`,
      checkIn: a.check_in || '--',
      checkOut: a.check_out || '--',
      hours: a.working_hours || '--',
      status: a.status || 'Present'
    }));

    // Upcoming Holidays
    const allHolidays = await holidayService.getHolidaysForYear(now.getFullYear());
    const upcomingHolidays = allHolidays
      .filter(h => (h.holiday_date || h.date) >= today)
      .slice(0, 4)
      .map((h, idx) => {
        const d = new Date(h.holiday_date || h.date);
        const day = isNaN(d.getTime()) ? '15' : String(d.getDate()).padStart(2, '0');
        const month = isNaN(d.getTime()) ? 'MAY' : d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        return {
          id: h.id || idx + 1,
          day,
          month,
          name: h.name,
          type: h.type || 'Company Holiday'
        };
      });

    // Attendance Insights (AI)
    const lateRate = totalBase > 0 ? ((lateToday / totalBase) * 100).toFixed(1) : '0';
    const attendanceInsights = {
      growth: {
        value: `${growthSymbol} ${Math.abs(growthDiff)}%`,
        text: Number(growthDiff) >= 0 ? 'Better attendance than last month' : 'Attendance lower than last month',
        color: Number(growthDiff) >= 0 ? 'text-emerald-500' : 'text-rose-500'
      },
      late: {
        value: `${lateRate}%`,
        text: `${lateToday} late arrival${lateToday === 1 ? '' : 's'} recorded today`,
        color: 'text-amber-500'
      },
      wfh: {
        value: wfhPercentage,
        text: `${workFromHome} remote check-in${workFromHome === 1 ? '' : 's'} today`,
        color: 'text-cyan-500'
      },
      sparkNote: `Today's attendance rate is ${presentPercentage} with ${presentToday} staff present.`
    };

    // Employees by Department (Vertical Bar Chart)
    const employeesByDept = departments.map(d => ({
      name: d.name,
      count: d.employees ? d.employees.length : 0,
      fill: '#3b82f6'
    }));

    // Leave Requests
    const leaves = await Leave.findAll({
      include: [{ model: Employee, as: 'employee' }, { model: LeaveType, as: 'leaveType' }],
      order: [['id', 'DESC']],
      limit: 5
    });

    const leaveRequests = leaves.map(l => {
      const fromD = new Date(l.start_date);
      const toD = new Date(l.end_date);
      const fromStr = isNaN(fromD.getTime()) ? l.start_date : fromD.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const toStr = isNaN(toD.getTime()) ? l.end_date : toD.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        id: l.id,
        name: l.employee ? `${l.employee.first_name} ${l.employee.last_name}` : 'Employee',
        avatar: l.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(l.employee?.first_name || 'E')}&background=2563eb&color=fff`,
        leaveType: l.leaveType?.name || 'General Leave',
        from: fromStr,
        to: toStr,
        status: l.status
      };
    });

    return successResponse(res, 'Admin Dashboard stats retrieved successfully', {
      stats,
      monthlyAttendance,
      attendanceStatus,
      departmentAttendance,
      recentActivities,
      recentAttendance,
      upcomingHolidays,
      attendanceInsights,
      employeesByDept,
      leaveRequests
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats
};
