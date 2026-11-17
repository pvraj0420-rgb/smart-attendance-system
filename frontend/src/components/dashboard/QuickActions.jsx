import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LuUserPlus, LuClock, LuCalendar, LuFileText } from 'react-icons/lu';

const QuickActions = ({ onOpenManualPunch }) => {
    const navigate = useNavigate();

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Quick Actions</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => navigate('/admin/employees')}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-500/30 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition text-center group"
                >
                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <LuUserPlus size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Add Employee</span>
                </button>

                <button
                    onClick={onOpenManualPunch}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition text-center group"
                >
                    <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <LuClock size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Mark Attendance</span>
                </button>

                <button
                    onClick={() => navigate('/admin/leaves')}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-purple-500/30 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 transition text-center group"
                >
                    <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <LuCalendar size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Apply Leave</span>
                </button>

                <button
                    onClick={() => navigate('/admin/reports')}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-cyan-500/30 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/30 transition text-center group"
                >
                    <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <LuFileText size={18} />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Generate Report</span>
                </button>
            </div>
        </div>
    );
};

export default QuickActions;

