import React from 'react';
import { useNavigate } from 'react-router-dom';

const getLeaveStatusBadge = (status) => {
  switch (status) {
    case 'Approved':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
    case 'Pending':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
    case 'Rejected':
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/30';
  }
};

const LeaveRequests = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Leave Requests</h3>
        <button
          onClick={() => navigate('/admin/leaves')}
          className="text-xs font-bold text-[#00B8B0] hover:text-[#009E97] transition"
        >
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-[#A9C4D5] font-semibold border-b border-slate-100 dark:border-[#24566B]/50">
              <th className="pb-3.5 font-bold text-left">Employee</th>
              <th className="pb-3.5 font-bold text-left">Leave Type</th>
              <th className="pb-3.5 font-bold text-center">From</th>
              <th className="pb-3.5 font-bold text-center">To</th>
              <th className="pb-3.5 font-bold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/30">
            {!data || data.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                  No pending leave requests.
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-[#061B2C]/50 transition"
                >
                  <td className="py-2.5 align-middle">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={row.avatar}
                        alt={row.name}
                        className="w-7 h-7 rounded-full object-cover border border-[#00B8B0]/30 shrink-0"
                      />
                      <span className="font-bold text-slate-900 dark:text-white">{row.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 align-middle text-slate-700 dark:text-slate-300 font-medium">
                    {row.leaveType}
                  </td>
                  <td className="py-2.5 align-middle text-center text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                    {row.from}
                  </td>
                  <td className="py-2.5 align-middle text-center text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                    {row.to}
                  </td>
                  <td className="py-2.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getLeaveStatusBadge(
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

export default LeaveRequests;
