import React from 'react';
import { useNavigate } from 'react-router-dom';

const getStatusBadge = (status) => {
  switch (status) {
    case 'Present':
      return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    case 'Late':
      return 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    case 'Absent':
      return 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800';
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200';
  }
};

const RecentAttendance = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Attendance</h3>
        <button
          onClick={() => navigate('/admin/attendance')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-2.5 font-medium">Employee</th>
              <th className="pb-2.5 font-medium">Check In</th>
              <th className="pb-2.5 font-medium">Check Out</th>
              <th className="pb-2.5 font-medium">Working Hours</th>
              <th className="pb-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {data.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                <td className="py-2.5 flex items-center gap-2.5">
                  <img
                    src={row.avatar}
                    alt={row.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <span className="font-bold text-slate-900 dark:text-white">{row.name}</span>
                </td>
                <td className="py-2.5 text-slate-600 dark:text-slate-300 font-medium">{row.checkIn}</td>
                <td className="py-2.5 text-slate-600 dark:text-slate-300 font-medium">{row.checkOut}</td>
                <td className="py-2.5 text-slate-600 dark:text-slate-300 font-medium">{row.hours}</td>
                <td className="py-2.5">
                  <span
                    className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(
                      row.status
                    )}`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentAttendance;
