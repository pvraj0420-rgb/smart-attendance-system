import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const EmployeesByDepartment = ({ data }) => {
    const navigate = useNavigate();

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Employees by Department</h3>
                <button
                    onClick={() => navigate('/admin/departments')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                    View All
                </button>
            </div>

            {!data || data.length === 0 ? (
                <div className="w-full h-44 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                    No department employee data available.
                </div>
            ) : (
                <div className="w-full h-44">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 15, right: 5, left: -20, bottom: 0 }}>
                            <XAxis
                                dataKey="name"
                                stroke="#94a3b8"
                                fontSize={10}
                                tickLine={false}
                                axisLine={{ stroke: '#e2e8f0' }}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={10}
                                tickLine={false}
                                axisLine={{ stroke: '#e2e8f0' }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#0f172a',
                                    borderColor: '#1e293b',
                                    borderRadius: '8px',
                                    color: '#fff',
                                    fontSize: '12px'
                                }}
                            />
                            <Bar
                                dataKey="count"
                                fill="#2563eb"
                                radius={[4, 4, 0, 0]}
                                label={{ position: 'top', fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default EmployeesByDepartment;

