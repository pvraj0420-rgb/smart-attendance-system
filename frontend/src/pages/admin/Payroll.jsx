import React, { useState, useEffect } from 'react';
import { DollarSign, Download, Zap, CheckCircle2 } from 'lucide-react';
import { getPayroll, generatePayroll, updatePayrollStatus } from '../../services/admin/adminService';

const Payroll = () => {
  const now = new Date();
  const [payrolls, setPayrolls] = useState([]);
  const [month, setMonth] = useState(now.toLocaleString('default', { month: 'long' }));
  const [year, setYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(false);

  const fetchPayrollData = async () => {
    try {
      const res = await getPayroll({ month, year });
      if (res?.data) setPayrolls(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPayrollData();
  }, [month, year]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await generatePayroll({ month, year });
      fetchPayrollData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await updatePayrollStatus(id, 'Paid');
      fetchPayrollData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadPayslip = (p) => {
    alert(`Downloading Payslip PDF for ${p.employee_name} (${p.month} ${p.year}) - Net: ₹${p.net_salary.toLocaleString('en-IN')}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Automated Payroll & Payslips
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Calculates monthly salary based on exact attendance days, overtime hours, late penalties, and leave deductions.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
        >
          <Zap size={16} /> {loading ? 'Computing...' : 'Generate Payroll'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Formula Basis</div>
          <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">
            Basic + OT + Bonus - Deductions
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Selected Period</div>
          <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
            {month} {year}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Processed Staff</div>
          <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {payrolls.length} Payslips
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Net Payout</div>
          <div className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">
            ₹{payrolls.reduce((sum, p) => sum + (p.net_salary || 0), 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Employee</th>
              <th className="pb-3.5 font-semibold text-left">Basic Salary</th>
              <th className="pb-3.5 font-semibold text-center">Attendance Days</th>
              <th className="pb-3.5 font-semibold text-center">Overtime Pay</th>
              <th className="pb-3.5 font-semibold text-center">Bonus</th>
              <th className="pb-3.5 font-semibold text-center">Deductions</th>
              <th className="pb-3.5 font-semibold text-center">Net Salary</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
              <th className="pb-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {payrolls.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400 font-medium">
                  No payroll records found for the selected period. Click "Generate Payroll" to calculate.
                </td>
              </tr>
            ) : (
              payrolls.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">{p.employee_name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle text-left font-bold text-slate-800 dark:text-slate-200">
                    ₹{p.basic_salary?.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 align-middle text-center text-slate-600 dark:text-slate-400">
                    {p.present_days} Pres / {p.late_days} Late
                  </td>
                  <td className="py-3.5 align-middle text-center font-bold text-emerald-600 dark:text-emerald-400">
                    +₹{p.overtime_amount}
                  </td>
                  <td className="py-3.5 align-middle text-center font-bold text-blue-600 dark:text-blue-400">
                    +₹{p.bonus}
                  </td>
                  <td className="py-3.5 align-middle text-center font-bold text-rose-600 dark:text-rose-400">
                    -₹{(p.late_penalty + p.leave_deduction + p.other_deduction).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 align-middle text-center font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                    ₹{p.net_salary?.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${
                        p.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : 'bg-amber-50 text-amber-600 border-amber-200'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleDownloadPayslip(p)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
                        title="Download Payslip PDF"
                      >
                        <Download size={15} />
                      </button>
                      {p.status !== 'Paid' && (
                        <button
                          onClick={() => handleMarkPaid(p.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payroll;
