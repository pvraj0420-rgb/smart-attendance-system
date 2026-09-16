export const initialDashboardStats = [
  {
    id: 'total',
    title: 'Total Employees',
    value: '0',
    subtext: 'Active workforce',
    subtextColor: 'text-emerald-500',
    icon: 'Users',
    iconBg: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'present',
    title: 'Present Today',
    value: '0',
    subtext: '0.0%',
    subtextColor: 'text-emerald-500',
    icon: 'UserCheck',
    iconBg: 'bg-emerald-50 text-emerald-500',
  },
  {
    id: 'absent',
    title: 'Absent Today',
    value: '0',
    subtext: '0.0%',
    subtextColor: 'text-rose-500',
    icon: 'UserX',
    iconBg: 'bg-rose-50 text-rose-500',
  },
  {
    id: 'leave',
    title: 'On Leave',
    value: '0',
    subtext: '0.0%',
    subtextColor: 'text-amber-500',
    icon: 'Calendar',
    iconBg: 'bg-amber-50 text-amber-500',
  },
  {
    id: 'late',
    title: 'Late Today',
    value: '0',
    subtext: '0.0%',
    subtextColor: 'text-purple-500',
    icon: 'Clock',
    iconBg: 'bg-purple-50 text-purple-500',
  },
  {
    id: 'wfh',
    title: 'Work From Home',
    value: '0',
    subtext: '0.0%',
    subtextColor: 'text-cyan-500',
    icon: 'Home',
    iconBg: 'bg-cyan-50 text-cyan-500',
  }
];

export const monthlyAttendanceOverviewData = [
  { day: '01', present: 0, absent: 0, late: 0 }
];

export const attendanceStatusPieData = [
  { name: 'Present', value: 0, percentage: '0%', color: '#10b981' },
  { name: 'Absent', value: 0, percentage: '0%', color: '#ef4444' },
  { name: 'On Leave', value: 0, percentage: '0%', color: '#f59e0b' }
];

export const departmentAttendanceData = [];

export const recentActivitiesData = [];

export const recentAttendanceTableData = [];

export const upcomingHolidaysData = [];

export const attendanceInsightsData = {
  growth: { value: '0%', text: 'Calculating attendance trends...', color: 'text-emerald-500' },
  late: { value: '0%', text: 'No late arrival issues today', color: 'text-rose-500' },
  wfh: { value: '0%', text: 'Remote attendance logged', color: 'text-cyan-500' },
  sparkNote: "System initialized. Live attendance sync active."
};

export const employeesByDepartmentData = [];

export const leaveRequestsData = [];
