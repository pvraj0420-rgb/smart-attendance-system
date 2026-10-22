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
    <div className="app-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white tracking-tight">
          Recent Attendance
        </h3>
        <button
          onClick={() => navigate('/admin/attendance')}
          className="text-xs font-bold text-[#00B8B0] hover:underline"
        >
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#53758A] dark:text-[#A9C4D5] font-semibold border-b border-[#D2E4EE] dark:border-[#24566B]">
              <th className="pb-3.5 font-semibold text-left">Employee</th>
              <th className="pb-3.5 font-semibold text-left">Check In</th>
              <th className="pb-3.5 font-semibold text-left">Check Out</th>
              <th className="pb-3.5 font-semibold text-center">Working Hours</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D2E4EE]/60 dark:divide-[#24566B]/60">
            {!data || data.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                  No attendance records logged today yet.
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                >
                  <td className="py-2.5 align-middle">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={row.avatar}
                        alt={row.name}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <span className="font-bold text-slate-900 dark:text-white">{row.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 align-middle text-slate-900 dark:text-white font-extrabold">
                    {row.checkIn}
                  </td>
                  <td className="py-2.5 align-middle text-slate-600 dark:text-slate-300 font-medium">
                    {row.checkOut}
                  </td>
                  <td className="py-2.5 align-middle text-center text-slate-600 dark:text-slate-300 font-medium">
                    {row.hours}
                  </td>
                  <td className="py-2.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentAttendance;
