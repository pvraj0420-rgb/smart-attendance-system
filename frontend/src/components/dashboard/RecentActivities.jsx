import React from 'react';
import { useNavigate } from 'react-router-dom';

const RecentActivities = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white tracking-tight">
          Recent Activities
        </h3>
        <button
          onClick={() => navigate('/admin/attendance')}
          className="text-xs font-bold text-[#00B8B0] hover:underline"
        >
          View All
        </button>
      </div>

      {!data || data.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#53758A] dark:text-[#A9C4D5]">
          No recent activity logs recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activity.avatar}
                  alt={activity.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/30"
                />
                <div>
                  <div className="text-xs font-bold text-[#082B40] dark:text-white leading-tight">
                    {activity.name}
                  </div>
                  <div className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                    {activity.action}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#53758A] dark:text-[#A9C4D5]">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivities;
