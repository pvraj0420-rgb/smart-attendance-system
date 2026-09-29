import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { getAttendanceReport, getDepartmentReport } from '../../services/admin/adminService';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [departmentData, setDepartmentData] = useState([]);
  const [summary, setSummary] = useState({
    totalRecords: 0,
    presentCount: 0,
    lateCount: 0,
    absentCount: 0,
    wfhCount: 0,
    averageAttendanceRate: '0%'
  });

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [attRes, deptRes] = await Promise.all([
          getAttendanceReport(),
          getDepartmentReport()
        ]);
        if (attRes?.data?.summary) setSummary(attRes.data.summary);
        if (deptRes?.data) setDepartmentData(deptRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchReports();
  }, []);

  const handleExport = (format) => {
    alert(`Exporting ${reportType.toUpperCase()} Report to ${format.toUpperCase()} format... Download will start shortly.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Attendance & Performance Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Generate comprehensive attendance, late arrival, absence, and departmental summaries with one-click export.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs transition"
          >
            <Download size={14} /> CSV
          </button>
          <button
            onClick={() => handleExport('excel')}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs transition"
          >
            <Download size={14} /> Excel
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition"
          >
            <Download size={14} /> PDF
          </button>
        </div>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Average Attendance</div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {summary.averageAttendanceRate}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Present Records</div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {summary.presentCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Late Entries</div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
            {summary.lateCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Unexcused Absents</div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
            {summary.absentCount}
          </div>
        </div>
      </div>

      {/* Department Breakdown Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Department-wise Breakdown
        </h3>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Department</th>
              <th className="pb-3.5 font-semibold text-center">Total Staff</th>
              <th className="pb-3.5 font-semibold text-center">Present Today</th>
              <th className="pb-3.5 font-semibold text-center">Attendance Rate</th>
              <th className="pb-3.5 font-semibold text-center">Late Arrival Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {departmentData.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                  No department breakdown records available.
                </td>
              </tr>
            ) : (
              departmentData.map((dept, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white">{dept.department}</td>
                  <td className="py-3.5 align-middle text-center text-slate-700 dark:text-slate-300 font-medium">{dept.totalStaff}</td>
                  <td className="py-3.5 align-middle text-center text-slate-700 dark:text-slate-300 font-medium">{dept.presentToday}</td>
                  <td className="py-3.5 align-middle text-center font-bold text-emerald-600 dark:text-emerald-400">{dept.attendanceRate}%</td>
                  <td className="py-3.5 align-middle text-center font-bold text-amber-600 dark:text-amber-400">{dept.lateRate}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
