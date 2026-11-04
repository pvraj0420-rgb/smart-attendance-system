import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/dateUtils';

const getLeaveStatusBadge = (status) => {
    
    switch (status) {
        case 'Approved':
            return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
        case 'Pending':
            return 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800';
        case 'Rejected':
            return 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800';
        default:
            return 'bg-slate-50 text-slate-600 border-slate-200';
    }
};

const LeaveRequests = ({ data }) => {
    const navigate = useNavigate();

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Leave Requests</h3>
                <button
                    onClick={() => navigate('/admin/leaves')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                    View All
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                    <thead>
                        <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
                            <th className="pb-3.5 font-semibold text-left">Employee</th>
                            <th className="pb-3.5 font-semibold text-left">Leave Type</th>
                            <th className="pb-3.5 font-semibold text-center">From</th>
                            <th className="pb-3.5 font-semibold text-center">To</th>
                            <th className="pb-3.5 font-semibold text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {(!data || data.length === 0) ? (
                            <tr>
                                <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                                    No pending leave requests.
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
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
                                    <td className="py-2.5 align-middle text-slate-700 dark:text-slate-300 font-medium">{row.leaveType}</td>
                                    <td className="py-2.5 align-middle text-center text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">{formatDate(row.from)}</td>
                                    <td className="py-2.5 align-middle text-center text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">{formatDate(row.to)}</td>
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

