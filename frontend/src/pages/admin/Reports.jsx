import React, { useState, useEffect } from 'react';
import {
  Download,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronDown,
  TrendingUp,
  FileBarChart2,
} from 'lucide-react';
import { getAttendanceReport, getDepartmentReport } from '../../services/admin/adminService';

const Reports = () => {
  const [reportMonth, setReportMonth] = useState('October 2026');
  const [departmentData, setDepartmentData] = useState([]);
  const [summary, setSummary] = useState({
    totalDays: 22,
    presentCount: 20,
    presentRate: '90.9%',
    absentCount: 1,
    absentRate: '4.5%',
    lateCount: 1,
    lateRate: '4.5%',
    avgWorkingHours: '8h 15m',
  });

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [attRes, deptRes] = await Promise.all([getAttendanceReport(), getDepartmentReport()]);
        if (attRes?.data?.summary) {
          const s = attRes.data.summary;
          setSummary({
            totalDays: s.totalRecords || 22,
            presentCount: s.presentCount || 20,
            presentRate: s.averageAttendanceRate || '90.9%',
            absentCount: s.absentCount || 1,
            absentRate: '4.5%',
            lateCount: s.lateCount || 1,
            lateRate: '4.5%',
            avgWorkingHours: '8h 15m',
          });
        }
        if (deptRes?.data) setDepartmentData(deptRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchReports();
  }, []);

  const handleExport = (format) => {
    alert(`Exporting Attendance Report for ${reportMonth} to ${format.toUpperCase()}...`);
  };

  // Mock Trend Chart Coordinates matching Reference Image curved line
  // Points: (1 Oct, 60%), (5 Oct, 88%), (10 Oct, 72%), (15 Oct, 92%), (20 Oct, 82%), (25 Oct, 94%), (31 Oct, 90%)
  const chartPoints = [
    { label: '1 Oct', val: 62 },
    { label: '5 Oct', val: 86 },
    { label: '10 Oct', val: 70 },
    { label: '15 Oct', val: 94 },
    { label: '20 Oct', val: 80 },
    { label: '25 Oct', val: 92 },
    { label: '31 Oct', val: 88 },
  ];

  // SVG Area path generator
  const svgWidth = 700;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 25;
  const graphWidth = svgWidth - paddingX * 2;
  const graphHeight = svgHeight - paddingY * 2;

  const getCoordinates = () => {
    return chartPoints.map((pt, i) => {
      const x = paddingX + (i / (chartPoints.length - 1)) * graphWidth;
      const y = svgHeight - paddingY - (pt.val / 100) * graphHeight;
      return { x, y, val: pt.val, label: pt.label };
    });
  };

  const coords = getCoordinates();

  // Create smooth bezier curve path
  const createSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const mx = (p0.x + p1.x) / 2;
      d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = createSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${svgHeight - paddingY} L ${coords[0].x} ${svgHeight - paddingY} Z`;

  // Daily Working Hours bars matching Reference Image
  const workingHoursBars = [
    { day: '01', hrs: 8.2 },
    { day: '02', hrs: 8.5 },
    { day: '03', hrs: 7.9 },
    { day: '04', hrs: 8.4 },
    { day: '05', hrs: 8.1 },
    { day: '06', hrs: 8.6 },
    { day: '07', hrs: 8.3 },
    { day: '08', hrs: 8.0 },
    { day: '09', hrs: 8.7 },
    { day: '10', hrs: 8.2 },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header: Analytics & Reports + Month Filter & Export (Exact match to Reference Image) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
            Analytics & Reports
          </h1>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-0.5">
            Track your performance and attendance
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month Selector Dropdown */}
          <div className="relative">
            <select
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#082B40] border border-[#D2E4EE] dark:border-[#24566B] text-[#082B40] dark:text-white shadow-xs focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/20 cursor-pointer"
            >
              <option value="October 2026">This Month</option>
              <option value="September 2026">Last Month</option>
              <option value="Year 2026">This Year</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>

          {/* Export Dropdown / Buttons */}
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition"
          >
            <Download size={14} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* 2. Top 4 KPI Cards matching Reference Image */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Days (Blue) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Total Days
            </span>
            <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              {summary.totalDays}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Calendar size={22} />
          </div>
        </div>

        {/* Card 2: Present (Green) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Present
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
                {summary.presentCount}
              </span>
              <span className="text-xs font-bold text-[#10B981]">{summary.presentRate}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} />
          </div>
        </div>

        {/* Card 3: Absent (Red) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Absent
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
                {summary.absentCount}
              </span>
              <span className="text-xs font-bold text-[#EF4444]">{summary.absentRate}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center shrink-0">
            <AlertCircle size={22} />
          </div>
        </div>

        {/* Card 4: Late (Amber) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Late
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
                {summary.lateCount}
              </span>
              <span className="text-xs font-bold text-[#F59E0B]">{summary.lateRate}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center shrink-0">
            <Clock size={22} />
          </div>
        </div>
      </div>

      {/* 3. Attendance Trend Chart Card matching Reference Image */}
      <div className="app-card p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00B8B0]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
              Attendance Trend
            </h2>
          </div>
          <span className="text-xs font-bold text-[#53758A] dark:text-[#A9C4D5]">This Month</span>
        </div>

        {/* Responsive Curved SVG Chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-56 sm:h-64"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#19D8E5" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#00B8B0" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#00B8B0" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 25, 50, 75, 100].map((pct) => {
              const y = svgHeight - paddingY - (pct / 100) * graphHeight;
              return (
                <g key={pct}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="currentColor"
                    className="text-[#D2E4EE]/50 dark:text-[#24566B]/50"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[10px] fill-[#53758A] dark:fill-[#A9C4D5] font-semibold"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            <path d={areaPath} fill="url(#trendGradient)" />

            {/* Curved Trend Line */}
            <path
              d={linePath}
              fill="none"
              stroke="#00B8B0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Data Dots with glow */}
            {coords.map((pt, idx) => (
              <g key={idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  className="fill-[#19D8E5] stroke-white dark:stroke-[#082B40]"
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={svgHeight - 6}
                  textAnchor="middle"
                  className="text-[10px] fill-[#53758A] dark:fill-[#A9C4D5] font-semibold"
                >
                  {pt.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* 4. Bottom Row: Attendance Summary Donut (Left) + Working Hours (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* LEFT: Attendance Summary Donut */}
        <div className="md:col-span-6 app-card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight mb-4">
              Attendance Summary
            </h2>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-4">
              {/* SVG Donut Chart */}
              <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="currentColor"
                    className="text-[#D2E4EE]/50 dark:text-[#24566B]/50"
                    strokeWidth="10"
                  />
                  {/* Present Arc (90.9% = ~228 of 251.2 perimeter) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#00B8B0"
                    strokeWidth="10"
                    strokeDasharray="228 251.2"
                    strokeLinecap="round"
                  />
                  {/* Absent / Late small Arc */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#EF4444"
                    strokeWidth="10"
                    strokeDasharray="11 251.2"
                    strokeDashoffset="-229"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Center Percentage Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
                    90.9%
                  </span>
                  <span className="text-[10px] text-[#53758A] dark:text-[#A9C4D5] font-semibold">
                    Adherence
                  </span>
                </div>
              </div>

              {/* Legend List matching Reference Image */}
              <div className="space-y-3 text-xs w-full max-w-[200px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00B8B0]" />
                    <span className="font-semibold text-[#082B40] dark:text-white">Present</span>
                  </div>
                  <span className="font-bold text-[#082B40] dark:text-white">20 Days</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                    <span className="font-semibold text-[#082B40] dark:text-white">Absent</span>
                  </div>
                  <span className="font-bold text-[#082B40] dark:text-white">1 Day</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                    <span className="font-semibold text-[#082B40] dark:text-white">Late</span>
                  </div>
                  <span className="font-bold text-[#082B40] dark:text-white">1 Day</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Working Hours Bars */}
        <div className="md:col-span-6 app-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
                Working Hours
              </h2>
            </div>

            {/* Average Daily Hours Callout */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <div className="text-xl font-black text-[#082B40] dark:text-white tracking-tight">
                  8h 15m
                </div>
                <div className="text-[11px] text-[#53758A] dark:text-[#A9C4D5] font-semibold">
                  Avg. Daily Hours
                </div>
              </div>
            </div>

            {/* Bar Chart matching Reference Image */}
            <div className="flex items-end justify-between gap-2 h-36 pt-4 border-b border-[#D2E4EE] dark:border-[#24566B]">
              {workingHoursBars.map((bar, idx) => {
                const heightPct = (bar.hrs / 10) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-[#00B8B0] to-[#19D8E5] group-hover:brightness-110 transition-all cursor-pointer"
                      style={{ height: `${heightPct}%` }}
                      title={`${bar.hrs} hours on Day ${bar.day}`}
                    />
                    <span className="text-[9px] text-[#53758A] dark:text-[#A9C4D5] font-bold">
                      {bar.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Department Breakdown Table */}
      <div className="app-card p-6 overflow-hidden">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white mb-4">
          Department-wise Breakdown
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-[#53758A] dark:text-[#A9C4D5] font-semibold border-b border-[#D2E4EE] dark:border-[#24566B]">
                <th className="pb-3.5 font-semibold text-left">Department</th>
                <th className="pb-3.5 font-semibold text-center">Total Staff</th>
                <th className="pb-3.5 font-semibold text-center">Present Today</th>
                <th className="pb-3.5 font-semibold text-center">Attendance Rate</th>
                <th className="pb-3.5 font-semibold text-center">Late Arrival Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2E4EE]/60 dark:divide-[#24566B]/60">
              {departmentData.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-[#53758A] dark:text-[#A9C4D5] font-medium"
                  >
                    No department breakdown records available.
                  </td>
                </tr>
              ) : (
                departmentData.map((dept, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50/60 dark:hover:bg-[#0B3047]/50 transition"
                  >
                    <td className="py-3.5 align-middle font-bold text-[#082B40] dark:text-white">
                      {dept.department}
                    </td>
                    <td className="py-3.5 align-middle text-center text-[#53758A] dark:text-[#A9C4D5] font-medium">
                      {dept.totalStaff}
                    </td>
                    <td className="py-3.5 align-middle text-center text-[#53758A] dark:text-[#A9C4D5] font-medium">
                      {dept.presentToday}
                    </td>
                    <td className="py-3.5 align-middle text-center font-bold text-[#10B981]">
                      {dept.attendanceRate}%
                    </td>
                    <td className="py-3.5 align-middle text-center font-bold text-[#F59E0B]">
                      {dept.lateRate}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
