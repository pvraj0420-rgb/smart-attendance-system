import React from 'react';
import { useNavigate } from 'react-router-dom';

const UpcomingHolidays = ({ data = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Upcoming Holidays
        </h3>
        <button
          onClick={() => navigate('/admin/holidays')}
          className="text-xs font-bold text-[#00B8B0] hover:text-[#009E97] transition"
        >
          View All
        </button>
      </div>

      <div className="space-y-3">
        {!data || data.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No upcoming holidays in the next 30 days
          </div>
        ) : (
          data.map((holiday) => (
            <div key={holiday.id || holiday.name} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#00B8B0]/15 border border-[#00B8B0]/30 flex flex-col items-center justify-center shrink-0">
                <span className="text-xs font-extrabold text-[#00B8B0] dark:text-[#19D8E5] leading-none">
                  {holiday.day}
                </span>
                <span className="text-[9px] font-bold text-[#00B8B0]/80 dark:text-[#19D8E5]/80 uppercase leading-none mt-0.5">
                  {holiday.month}
                </span>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {holiday.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {holiday.type || holiday.category || 'Public Holiday'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UpcomingHolidays;
