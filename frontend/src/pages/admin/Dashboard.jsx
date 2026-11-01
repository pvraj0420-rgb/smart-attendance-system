import React, { useState, useEffect, useContext } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { getAdminDashboard } from '../../services/admin/adminService';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import AttendanceStatus from '../../components/dashboard/AttendanceStatus';
import DepartmentAttendance from '../../components/dashboard/DepartmentAttendance';
import RecentActivities from '../../components/dashboard/RecentActivities';
import RecentAttendance from '../../components/dashboard/RecentAttendance';
import UpcomingHolidays from '../../components/dashboard/UpcomingHolidays';
import AttendanceInsights from '../../components/dashboard/AttendanceInsights';
import EmployeesByDepartment from '../../components/dashboard/EmployeesByDepartment';
import LeaveRequests from '../../components/dashboard/LeaveRequests';
import QuickActions from '../../components/dashboard/QuickActions';
import ManualPunchModal from '../../components/ManualPunchModal';
import {
  initialDashboardStats,
  monthlyAttendanceOverviewData,
  attendanceStatusPieData,
  departmentAttendanceData,
  recentActivitiesData,
  recentAttendanceTableData,
  upcomingHolidaysData,
  attendanceInsightsData,
  employeesByDepartmentData,
  leaveRequestsData,
} from '../../data/dashboardData';

import { getTimeGreeting } from '../../utils/greeting';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [manualPunchOpen, setManualPunchOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const res = await getAdminDashboard();
      if (res?.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Map dynamic backend stats
  const statsList = initialDashboardStats.map((item) => {
    if (data?.stats) {
      if (item.id === 'total' && data.stats.totalEmployees !== undefined) {
        return {
          ...item,
          value: data.stats.totalEmployees.toLocaleString(),
          subtext: data.stats.totalGrowth || item.subtext,
        };
      }
      if (item.id === 'present' && data.stats.presentToday !== undefined) {
        return {
          ...item,
          value: data.stats.presentToday.toLocaleString(),
          subtext: data.stats.presentPercentage || item.subtext,
        };
      }
      if (item.id === 'absent' && data.stats.absentToday !== undefined) {
        return {
          ...item,
          value: data.stats.absentToday.toLocaleString(),
          subtext: data.stats.absentPercentage || item.subtext,
        };
      }
      if (item.id === 'leave' && data.stats.onLeave !== undefined) {
        return {
          ...item,
          value: data.stats.onLeave.toLocaleString(),
          subtext: data.stats.leavePercentage || item.subtext,
        };
      }
      if (item.id === 'late' && data.stats.lateToday !== undefined) {
        return {
          ...item,
          value: data.stats.lateToday.toLocaleString(),
          subtext: data.stats.latePercentage || item.subtext,
        };
      }
      if (item.id === 'wfh' && data.stats.workFromHome !== undefined) {
        return {
          ...item,
          value: data.stats.workFromHome.toLocaleString(),
          subtext: data.stats.wfhPercentage || item.subtext,
        };
      }
    }
    return item;
  });

  const monthlyAttendance = data?.monthlyAttendance || monthlyAttendanceOverviewData;
  const attendanceStatus = data?.attendanceStatus || attendanceStatusPieData;
  const departmentAttendance = data?.departmentAttendance || departmentAttendanceData;
  const recentActivities = data?.recentActivities || recentActivitiesData;
  const recentAttendance = data?.recentAttendance || recentAttendanceTableData;
  const upcomingHolidays = data?.upcomingHolidays || upcomingHolidaysData;
  const employeesByDept = data?.employeesByDept || employeesByDepartmentData;
  const leaveRequests = data?.leaveRequests || leaveRequestsData;
  const attendanceInsights = data?.attendanceInsights || attendanceInsightsData;

  const timeGreeting = getTimeGreeting(user?.name || 'Administrator');
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* 1. Dynamic Time Greeting & Date Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {timeGreeting.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {timeGreeting.subtitle}
          </p>
        </div>

        <button className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs hover:border-blue-500/50 transition">
          <CalendarDays size={16} className="text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Today: {todayFormatted}
          </span>
          <ChevronDown size={14} className="text-slate-400" />
        </button>
      </div>

      {/* 2. Top 6 KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsList.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            subtext={stat.subtext}
            subtextColor={stat.subtextColor}
            icon={stat.icon}
            iconBg={stat.iconBg}
          />
        ))}
      </div>

      {/* 3. Middle Row 1: Monthly Attendance, Status Donut, Dept Progress, Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        <AttendanceChart data={monthlyAttendance} />
        <AttendanceStatus data={attendanceStatus} />
        <DepartmentAttendance data={departmentAttendance} />
        <RecentActivities data={recentActivities} />
      </div>

      {/* 4. Middle Row 2: Recent Attendance Table, Upcoming Holidays, AI Attendance Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 xl:col-span-1">
          <RecentAttendance data={recentAttendance} />
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
          <UpcomingHolidays data={upcomingHolidays} />
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
          <AttendanceInsights data={attendanceInsights} />
        </div>
      </div>

      {/* 5. Bottom Row 3: Employees by Dept Bar Chart, Leave Requests Table, Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <EmployeesByDepartment data={employeesByDept} />
        <LeaveRequests data={leaveRequests} />
        <QuickActions onOpenManualPunch={() => setManualPunchOpen(true)} />
      </div>

      {/* Manual Punch Override Modal */}
      <ManualPunchModal
        isOpen={manualPunchOpen}
        onClose={() => setManualPunchOpen(false)}
        employees={recentAttendance.map((a) => ({ id: a.id, name: a.name }))}
        onSaveSuccess={fetchDashboardData}
      />
    </div>
  );
};

export default Dashboard;
