import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const AttendanceStatus = ({ data }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Attendance Status</h3>
      </div>

      <div className="relative w-full h-36 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={62}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">1,248</span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Total</span>
        </div>
      </div>

      <div className="space-y-1.5 mt-2 text-xs">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
              <span className="text-slate-600 dark:text-slate-400 font-medium">{item.name}</span>
            </div>
            <span className="font-bold text-slate-900 dark:text-white">{item.percentage}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceStatus;
