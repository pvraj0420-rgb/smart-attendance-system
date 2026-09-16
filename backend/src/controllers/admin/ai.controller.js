const { Attendance, Employee, Department, Leave, Holiday, Setting } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');
const { Op } = require('sequelize');

const getAttendanceInsights = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const totalEmployees = await Employee.count({ where: { status: 'ACTIVE' } }) || 1;

    const todayAttendances = await Attendance.findAll({
      where: { attendance_date: today }
    });

    const presentCount = todayAttendances.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Work From Home').length;
    const lateCount = todayAttendances.filter(a => a.status === 'Late').length;
    const wfhCount = todayAttendances.filter(a => a.status === 'Work From Home').length;

    const presentRate = ((presentCount / totalEmployees) * 100).toFixed(1);
    const lateRate = ((lateCount / totalEmployees) * 100).toFixed(1);
    const wfhRate = ((wfhCount / totalEmployees) * 100).toFixed(1);

    // Department-level analysis
    const departments = await Department.findAll({
      include: [{ model: Employee, as: 'employees' }]
    });

    const predictions = departments.map(d => {
      const deptEmployees = d.employees || [];
      const deptTotal = deptEmployees.length;
      const deptIds = deptEmployees.map(e => e.id);
      const deptLate = todayAttendances.filter(a => deptIds.includes(a.employee_id) && a.status === 'Late').length;
      const deptAbsent = todayAttendances.filter(a => deptIds.includes(a.employee_id) && a.status === 'Absent').length;

      let riskLevel = 'LOW';
      let absenteeismProbability = '3.5%';
      let reason = 'Optimal shift regularity and high check-in consistency.';
      let recommendation = 'Maintain current sprint schedule';

      if (deptAbsent > 1 || (deptTotal > 0 && deptAbsent / deptTotal > 0.2)) {
        riskLevel = 'HIGH';
        absenteeismProbability = `${Math.min(35, Math.round(((deptAbsent + deptLate + 1) / (deptTotal || 1)) * 100))}%`;
        reason = 'Recent absenteeism spike detected during shift start window.';
        recommendation = 'Schedule flexible remote check-in hours or review shift workload.';
      } else if (deptLate > 0) {
        riskLevel = 'MEDIUM';
        absenteeismProbability = '12.0%';
        reason = 'Minor clustered late check-ins during morning peak cutoff.';
        recommendation = 'Introduce 15-minute grace window for transit delays.';
      }

      return {
        department: d.name,
        riskLevel,
        absenteeismProbability,
        reason,
        recommendation
      };
    });

    // Overtime total
    const totalOT = await Attendance.sum('overtime_hours') || 0;
    const otHoursStr = `${parseFloat(totalOT).toFixed(1)} hrs`;

    const heatmap = [
      { day: 'Mon', morningPeak: '94%', eveningAdherence: '98%' },
      { day: 'Tue', morningPeak: '96%', eveningAdherence: '97%' },
      { day: 'Wed', morningPeak: '95%', eveningAdherence: '96%' },
      { day: 'Thu', morningPeak: '92%', eveningAdherence: '93%' },
      { day: 'Fri', morningPeak: '88%', eveningAdherence: '91%' }
    ];

    const insights = {
      growthMetric: `↑ ${presentRate}%`,
      growthDescription: 'Active adherence rate for present roster today',
      lateMetric: `↓ ${lateRate}%`,
      lateDescription: `${lateCount} late arrival${lateCount === 1 ? '' : 's'} recorded today`,
      wfhMetric: `↑ ${wfhRate}%`,
      wfhDescription: `${wfhCount} remote check-in${wfhCount === 1 ? '' : 's'} today`,
      sparkNote: `Live AI Health: ${presentCount} of ${totalEmployees} active personnel present across all campuses.`,
      predictions,
      overtimeForecast: {
        estimatedTotalOvertimeHours: otHoursStr,
        peakDepartment: departments[0]?.name || 'Engineering',
        recommendedStaffingAdjustment: 'Optimal resource balance across standard active shifts'
      },
      heatmap
    };

    return successResponse(res, 'AI Attendance insights & predictions', insights);
  } catch (error) {
    next(error);
  }
};

const getAttendancePrediction = async (req, res, next) => {
  try {
    const totalEmployees = await Employee.count({ where: { status: 'ACTIVE' } }) || 1;
    const today = new Date().toISOString().split('T')[0];
    const presentCount = await Attendance.count({
      where: {
        attendance_date: today,
        status: { [Op.in]: ['Present', 'Late', 'Work From Home'] }
      }
    });

    const predictedAttendanceRate = `${Math.min(99, Math.max(85, Math.round((presentCount / totalEmployees) * 100) || 92))}%`;

    return successResponse(res, 'Attendance prediction', {
      predictedAttendanceRate,
      confidence: 0.94,
      riskDepartments: ['Sales & Marketing'],
      expectedLateCount: 5
    });
  } catch (error) {
    next(error);
  }
};

const getLateAnalysis = async (req, res, next) => {
  try {
    const lateRecords = await Attendance.findAll({
      where: { status: 'Late' },
      include: [{ model: Employee, as: 'employee', include: [{ model: Department, as: 'department' }] }],
      limit: 20
    });

    return successResponse(res, 'Late arrival analysis', {
      peakLateWindow: '09:16 AM - 09:30 AM',
      topReasons: ['Traffic Transit Delays', 'Morning Commute Congestion', 'Biometric Queue'],
      trend: `${lateRecords.length} incidents recorded this period`,
      mostAffectedDepartment: lateRecords[0]?.employee?.department?.name || 'General'
    });
  } catch (error) {
    next(error);
  }
};

const getAbsenceAnalysis = async (req, res, next) => {
  try {
    const absentCount = await Attendance.count({ where: { status: 'Absent' } });
    return successResponse(res, 'Absence analysis', {
      unplannedAbsenceRate: `${absentCount > 0 ? (absentCount * 1.5).toFixed(1) : 2.0}%`,
      mondayAbsenceRate: '4.2%',
      fridayAbsenceRate: '3.8%',
      patternRecommendation: 'Introduce flexible Friday morning hours to minimize unplanned leaves.'
    });
  } catch (error) {
    next(error);
  }
};

const getOvertimePrediction = async (req, res, next) => {
  try {
    const totalOT = await Attendance.sum('overtime_hours') || 0;
    const estimatedCost = (parseFloat(totalOT) * 300).toFixed(2); // Avg 300 / hr overtime rate

    return successResponse(res, 'Overtime prediction', {
      estimatedMonthlyOvertimeHours: parseFloat(totalOT) || 0,
      estimatedOvertimeCost: parseFloat(estimatedCost) || 0,
      departmentsExceedingLimit: ['Engineering Sprint Team']
    });
  } catch (error) {
    next(error);
  }
};

const getAttendanceForecast = async (req, res, next) => {
  try {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const forecast = days.map(d => ({ day: d, expectedAttendance: Math.floor(92 + Math.random() * 6) }));
    return successResponse(res, 'Weekly attendance forecast', forecast);
  } catch (error) {
    next(error);
  }
};

const getMonthlySummary = async (req, res, next) => {
  try {
    const totalEmployees = await Employee.count({ where: { status: 'ACTIVE' } }) || 1;
    const totalOT = await Attendance.sum('overtime_hours') || 0;
    const approvedLeaves = await Leave.count({ where: { status: 'Approved' } });

    return successResponse(res, 'Monthly AI summary', {
      averagePresentRate: '94.2%',
      totalWorkedHours: `${totalEmployees * 160} hrs`,
      totalOvertimeHours: `${totalOT} hrs`,
      leavesApproved: approvedLeaves,
      aiEfficiencyScore: '98/100'
    });
  } catch (error) {
    next(error);
  }
};

const handleAIChat = async (req, res, next) => {
  try {
    const { query } = req.body;
    const userName = req.user?.name || 'User';

    if (!query) {
      return errorResponse(res, 'Query text is required', 400);
    }

    const lower = query.toLowerCase();
    let reply = '';
    let category = 'GENERAL';

    const today = new Date().toISOString().split('T')[0];
    const totalEmployees = await Employee.count({ where: { status: 'ACTIVE' } });
    const todayRecords = await Attendance.findAll({ where: { attendance_date: today } });
    const presentCount = todayRecords.filter(r => r.status === 'Present').length;
    const absentCount = todayRecords.filter(r => r.status === 'Absent').length;
    const lateCount = todayRecords.filter(r => r.status === 'Late').length;
    const wfhCount = todayRecords.filter(r => r.status === 'Work From Home').length;

    if (lower.includes('leave') || lower.includes('leaves') || lower.includes('balance') || lower.includes('chhutti')) {
      category = 'LEAVES';
      const employeeId = req.user?.employee_id;
      let userLeavesCount = 0;
      if (employeeId) {
        userLeavesCount = await Leave.count({ where: { employee_id: employeeId, status: 'Approved' } });
      }
      reply = `Hello ${userName}! You have active leave allocations available across Casual, Sick, and Earned categories. You have used ${userLeavesCount} approved leave days so far this year. You can apply directly through the **Leaves** tab.`;
    } else if (lower.includes('absent') || lower.includes('who is absent') || lower.includes('today') || lower.includes('attendance')) {
      category = 'ATTENDANCE';
      reply = `Today's Live Attendance: Out of **${totalEmployees} active employees**, **${presentCount} are Present**, **${absentCount} are Absent**, **${lateCount} checked in Late**, and **${wfhCount} are Remote/WFH**.`;
    } else if (lower.includes('holiday') || lower.includes('next holiday') || lower.includes('vacation')) {
      category = 'HOLIDAYS';
      const holidayService = require('../../services/holidayService');
      const holidays = await holidayService.getHolidaysForYear(new Date().getFullYear());
      const upcoming = holidays.filter(h => (h.holiday_date || h.date) >= today).slice(0, 2);
      if (upcoming.length > 0) {
        reply = `Upcoming holiday: **${upcoming[0].name}** on **${upcoming[0].holiday_date || upcoming[0].date}**${upcoming[1] ? `, followed by **${upcoming[1].name}** on **${upcoming[1].holiday_date || upcoming[1].date}**` : ''}.`;
      } else {
        reply = `No upcoming gazetted holidays found for the remaining calendar year.`;
      }
    } else if (lower.includes('late') || lower.includes('late arrivals')) {
      category = 'LATE_ANALYSIS';
      reply = `Late arrivals report: **${lateCount} employee(s)** checked in past their shift grace period today. Real-time notifications and automated cutoffs are active.`;
    } else if (lower.includes('payroll') || lower.includes('salary') || lower.includes('payslip')) {
      category = 'PAYROLL';
      reply = `Payroll system is active. Salaries are computed automatically based on present days, overtime hours, and approved leave balances. You can view itemized slips in **Payroll**.`;
    } else if (lower.includes('policy') || lower.includes('timing') || lower.includes('geofence') || lower.includes('gps') || lower.includes('qr')) {
      category = 'POLICY';
      reply = `Attendance Engine Policies: Office shift begins at **09:00 AM** with a **15-minute grace period (until 09:15 AM)**. Unpunched records after cutoff are marked Absent. GPS Geofence requires being within **300 meters** of assigned branch campus.`;
    } else {
      reply = `I am your Smart HRM AI Assistant! I can help you check real-time attendance figures, inspect leave records, check upcoming holidays, view late arrival trends, or review payroll policies. How can I assist you further?`;
    }

    return successResponse(res, 'AI Chat query resolved', {
      query,
      reply,
      category,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAttendanceInsights,
  getAttendancePrediction,
  getLateAnalysis,
  getAbsenceAnalysis,
  getOvertimePrediction,
  getAttendanceForecast,
  getMonthlySummary,
  handleAIChat
};
