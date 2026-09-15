export const initialDashboardStats = [
  {
    id: 'total',
    title: 'Total Employees',
    value: '1,248',
    subtext: '↑ 12.5% vs last month',
    subtextColor: 'text-emerald-500',
    icon: 'Users',
    iconBg: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'present',
    title: 'Present Today',
    value: '1,025',
    subtext: '82.21%',
    subtextColor: 'text-emerald-500',
    icon: 'UserCheck',
    iconBg: 'bg-emerald-50 text-emerald-500',
  },
  {
    id: 'absent',
    title: 'Absent Today',
    value: '123',
    subtext: '9.87%',
    subtextColor: 'text-rose-500',
    icon: 'UserX',
    iconBg: 'bg-rose-50 text-rose-500',
  },
  {
    id: 'leave',
    title: 'On Leave',
    value: '100',
    subtext: '8.01%',
    subtextColor: 'text-amber-500',
    icon: 'Calendar',
    iconBg: 'bg-amber-50 text-amber-500',
  },
  {
    id: 'late',
    title: 'Late Today',
    value: '45',
    subtext: '3.61%',
    subtextColor: 'text-purple-500',
    icon: 'Clock',
    iconBg: 'bg-purple-50 text-purple-500',
  },
  {
    id: 'wfh',
    title: 'Work From Home',
    value: '28',
    subtext: '2.24%',
    subtextColor: 'text-cyan-500',
    icon: 'Home',
    iconBg: 'bg-cyan-50 text-cyan-500',
  }
];

export const monthlyAttendanceOverviewData = [
  { day: '01', present: 1010, absent: 80, late: 35 },
  { day: '05', present: 1030, absent: 70, late: 40 },
  { day: '10', present: 990, absent: 110, late: 50 },
  { day: '15', present: 1045, absent: 65, late: 30 },
  { day: '20', present: 1025, absent: 85, late: 45 },
  { day: '25', present: 1060, absent: 50, late: 25 },
  { day: '31', present: 1025, absent: 123, late: 45 }
];

export const attendanceStatusPieData = [
  { name: 'Present', value: 1025, percentage: '82.21%', color: '#10b981' },
  { name: 'Absent', value: 123, percentage: '9.87%', color: '#ef4444' },
  { name: 'On Leave', value: 100, percentage: '8.01%', color: '#f59e0b' }
];

export const departmentAttendanceData = [
  { name: 'Engineering', percentage: 83.75, color: 'bg-blue-500' },
  { name: 'Marketing', percentage: 85.33, color: 'bg-purple-500' },
  { name: 'Sales', percentage: 80.00, color: 'bg-cyan-500' },
  { name: 'HR', percentage: 88.21, color: 'bg-emerald-500' },
  { name: 'Finance', percentage: 82.10, color: 'bg-amber-500' }
];

export const recentActivitiesData = [
  { id: 1, name: 'Rahul Sharma', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', action: 'checked in', time: '09:15 AM' },
  { id: 2, name: 'Priya Patel', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', action: 'applied for leave', time: '10:30 AM' },
  { id: 3, name: 'Amit Kumar', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop', action: 'checked out', time: '06:45 PM' },
  { id: 4, name: 'Neha Singh', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop', action: 'applied for leave', time: '11:20 AM' }
];

export const recentAttendanceTableData = [
  { id: 1, name: 'Rahul Sharma', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', checkIn: '09:15 AM', checkOut: '06:15 PM', hours: '8h 00m', status: 'Present' },
  { id: 2, name: 'Priya Patel', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', checkIn: '09:05 AM', checkOut: '06:10 PM', hours: '8h 05m', status: 'Present' },
  { id: 3, name: 'Amit Kumar', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop', checkIn: '09:25 AM', checkOut: '--', hours: '--', status: 'Late' },
  { id: 4, name: 'Neha Singh', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop', checkIn: '09:10 AM', checkOut: '--', hours: '--', status: 'Absent' },
  { id: 5, name: 'Vikram Mehta', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', checkIn: '09:20 AM', checkOut: '06:20 PM', hours: '8h 00m', status: 'Present' }
];

export const upcomingHolidaysData = [
  { id: 1, day: '15', month: 'MAY', name: 'Independence Day', type: 'National Holiday' },
  { id: 2, day: '26', month: 'AUG', name: 'Janmashtami', type: 'Religious Holiday' },
  { id: 3, day: '07', month: 'SEP', name: 'Ganesh Chaturthi', type: 'Religious Holiday' },
  { id: 4, day: '02', month: 'OCT', name: 'Gandhi Jayanti', type: 'National Holiday' }
];

export const attendanceInsightsData = {
  growth: { value: '↑ 12.5%', text: 'Better attendance than last month', color: 'text-emerald-500' },
  late: { value: '↓ 8.2%', text: 'Late arrivals reduced this week', color: 'text-rose-500' },
  wfh: { value: '↑ 5.1%', text: 'Work-from-home increased', color: 'text-cyan-500' },
  sparkNote: "Great Progress!\nYour team's attendance is 12.5% better than last month."
};

export const employeesByDepartmentData = [
  { name: 'Engineering', count: 320 },
  { name: 'Marketing', count: 150 },
  { name: 'Sales', count: 200 },
  { name: 'HR', count: 120 },
  { name: 'Finance', count: 100 },
  { name: 'Others', count: 358 }
];

export const leaveRequestsData = [
  { id: 1, name: 'Priya Patel', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', leaveType: 'Casual Leave', from: 'May 14', to: 'May 16', status: 'Pending' },
  { id: 2, name: 'Amit Kumar', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop', leaveType: 'Sick Leave', from: 'May 20', to: 'May 22', status: 'Approved' },
  { id: 3, name: 'Neha Singh', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop', leaveType: 'Earned Leave', from: 'May 25', to: 'May 27', status: 'Pending' },
  { id: 4, name: 'Vikram Mehta', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', leaveType: 'Unpaid Leave', from: 'May 28', to: 'May 30', status: 'Rejected' }
];
