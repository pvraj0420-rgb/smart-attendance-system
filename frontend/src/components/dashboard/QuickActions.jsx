import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Clock, Calendar, FileText } from 'lucide-react';

const QuickActions = ({ onOpenManualPunch }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Quick Actions</h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/admin/employees')}
          className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50 hover:border-[#00B8B0]/50 hover:bg-[#00B8B0]/5 dark:hover:bg-[#00B8B0]/10 transition text-center group"
        >
          <div className="w-10 h-10 rounded-full bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <UserPlus size={18} />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Add Employee</span>
        </button>

        <button
          onClick={onOpenManualPunch}
          className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50 hover:border-[#19D8E5]/50 hover:bg-[#19D8E5]/5 dark:hover:bg-[#19D8E5]/10 transition text-center group"
        >
          <div className="w-10 h-10 rounded-full bg-[#19D8E5]/15 text-[#19D8E5] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Clock size={18} />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Mark Attendance
          </span>
        </button>

        <button
          onClick={() => navigate('/admin/leaves')}
          className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50 hover:border-amber-500/50 hover:bg-amber-500/5 dark:hover:bg-amber-500/10 transition text-center group"
        >
          <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Calendar size={18} />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Apply Leave</span>
        </button>

        <button
          onClick={() => navigate('/admin/reports')}
          className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50 hover:border-[#00B8B0]/50 hover:bg-[#00B8B0]/5 dark:hover:bg-[#00B8B0]/10 transition text-center group"
        >
          <div className="w-10 h-10 rounded-full bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <FileText size={18} />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Generate Report
          </span>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
