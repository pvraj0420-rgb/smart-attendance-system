import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const AttendanceStatus = ({ data }) => {
  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white tracking-tight">
          Attendance Status
        </h3>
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
                <Cell
                  key={`cell-${index}`}
                  fill={entry.name === 'Present' ? '#00B8B0' : entry.color}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-sm font-black text-[#082B40] dark:text-white leading-tight">
            {(Array.isArray(data) ? data.reduce((sum, item) => sum + (Number(item.value) || 0), 0) : 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-[#53758A] dark:text-[#A9C4D5] font-semibold">
            Total
          </span>
        </div>
      </div>

      <div className="space-y-1.5 mt-2 text-xs">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: item.name === 'Present' ? '#00B8B0' : item.color }}
              ></span>
              <span className="text-[#53758A] dark:text-[#A9C4D5] font-medium">{item.name}</span>
            </div>
            <span className="font-bold text-[#082B40] dark:text-white">{item.percentage}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceStatus;
