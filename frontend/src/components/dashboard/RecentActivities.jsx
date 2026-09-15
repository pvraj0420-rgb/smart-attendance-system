import React from 'react';
import { useNavigate } from 'react-router-dom';

const RecentActivities = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Activities</h3>
        <button
          onClick={() => navigate('/admin/attendance')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="space-y-3">
        {data.map((activity) => (
          <div key={activity.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={activity.avatar}
                alt={activity.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {activity.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activity.action}
                </div>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {activity.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivities;
