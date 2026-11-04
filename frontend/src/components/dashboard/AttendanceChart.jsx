import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const AttendanceChart = ({ data }) => {
  return (
    <div className="app-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-[#082B40] dark:text-white tracking-tight">
          Monthly Attendance Overview
        </h3>
        <div className="flex items-center gap-2">
          <button className="text-xs font-semibold bg-slate-100 dark:bg-[#0B3047] text-[#53758A] dark:text-[#A9C4D5] px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-slate-200 transition">
            {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}{' '}
            <span>⌵</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 text-xs mb-3 text-[#53758A] dark:text-[#A9C4D5]">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#00B8B0] inline-block"></span> Present
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span> Absent
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Late
        </div>
      </div>

      {!data || data.length === 0 ? (
        <div className="w-full h-44 flex items-center justify-center text-xs text-[#53758A] dark:text-[#A9C4D5]">
          No monthly attendance records found.
        </div>
      ) : (
        <div className="w-full h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={3}>
              <XAxis
                dataKey="day"
                stroke="#53758A"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#24566B' }}
              />
              <YAxis
                stroke="#53758A"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#24566B' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#061B2C',
                  borderColor: '#24566B',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="present" fill="#00B8B0" radius={[3, 3, 0, 0]} />
              <Bar dataKey="absent" fill="#ef4444" radius={[3, 3, 0, 0]} />
              <Bar dataKey="late" fill="#f59e0b" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default AttendanceChart;
