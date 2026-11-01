import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const EmployeesByDepartment = ({ data }) => {
  const navigate = useNavigate();

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Employees by Department
        </h3>
        <button
          onClick={() => navigate('/admin/departments')}
          className="text-xs font-bold text-[#00B8B0] hover:text-[#009E97] transition"
        >
          View All
        </button>
      </div>

      <div className="w-full h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 15, right: 5, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="name"
              stroke="#6A8EAA"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#24566B' }}
            />
            <YAxis
              stroke="#6A8EAA"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#24566B' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#082B40',
                borderColor: '#24566B',
                borderRadius: '12px',
                color: '#F8FAFC',
                fontSize: '12px',
              }}
            />
            <Bar
              dataKey="count"
              fill="#00B8B0"
              radius={[6, 6, 0, 0]}
              label={{ position: 'top', fill: '#19D8E5', fontSize: 10, fontWeight: 700 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EmployeesByDepartment;
