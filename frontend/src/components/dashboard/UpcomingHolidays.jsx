import React from 'react';
import { useNavigate } from 'react-router-dom';

const UpcomingHolidays = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Holidays</h3>
        <button
          onClick={() => navigate('/admin/holidays')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="space-y-3">
        {data.map((holiday) => (
          <div key={holiday.id} className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex flex-col items-center justify-center shrink-0">
              <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 leading-none">
                {holiday.day}
              </span>
              <span className="text-[9px] font-bold text-blue-400 dark:text-blue-300 uppercase leading-none mt-0.5">
                {holiday.month}
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {holiday.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {holiday.type}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingHolidays;
