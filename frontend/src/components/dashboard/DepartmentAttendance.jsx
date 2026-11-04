import React from 'react';
import { useNavigate } from 'react-router-dom';

const DepartmentAttendance = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white tracking-tight">
          Department Attendance
        </h3>
        <button
          onClick={() => navigate('/admin/departments')}
          className="text-xs font-bold text-[#00B8B0] hover:underline"
        >
          View All
        </button>
      </div>

      {!data || data.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#53758A] dark:text-[#A9C4D5]">
          No department attendance data available.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((dept, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-[#53758A] dark:text-[#A9C4D5]">{dept.name}</span>
                <span className="text-[#082B40] dark:text-white font-bold">{dept.percentage}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#0B3047] rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full ${dept.color}`}
                  style={{ width: `${dept.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentAttendance;
