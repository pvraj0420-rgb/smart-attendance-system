import React, { useState, useEffect } from 'react';
import { LuDollarSign, LuDownload, LuZap, LuCircleCheck as LuCheckCircle2, LuFileSpreadsheet, LuCheck } from 'react-icons/lu';
import {
  getPayroll,
  generatePayroll,
  updatePayrollStatus,
} from '../../services/admin/adminService';
import { useAuth } from '../../context/AuthContext';
import { downloadPayslipPDF } from '../../utils/payslipGenerator';

const Payroll = () => {
  const { hasPermission } = useAuth();
  const now = new Date();
  const [payrolls, setPayrolls] = useState([]);
  const [month, setMonth] = useState(now.toLocaleString('default', { month: 'long' }));
  const [year, setYear] = useState(now.getFullYear());
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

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
      showToast(`Payroll generated for ${month} ${year}`);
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
      showToast('Status marked as Paid');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadPayslip = (p) => {
    try {
      downloadPayslipPDF(p);
      showToast(`Downloaded payslip for ${p.employee_name}`);
    } catch (err) {
      alert('Failed to generate payslip PDF: ' + err.message);
    }
  };

  const exportPayrollCSV = () => {
    if (payrolls.length === 0) {
      alert('No payroll data to export for selected month/year.');
      return;
    }

    const headers = [
      'Employee Code',
      'Employee Name',
      'Department',
      'Month',
      'Year',
      'Basic Salary',
      'Present Days',
      'Late Days',
      'Overtime Amount',
      'Bonus',
      'Late Penalty',
      'Leave Deduction',
      'Other Deductions',
      'Net Salary',
      'Status'
    ];

    const rows = payrolls.map((p) => [
      `"${p.employee_code || ''}"`,
      `"${p.employee_name || ''}"`,
      `"${p.department || ''}"`,
      `"${p.month || month}"`,
      `"${p.year || year}"`,
      p.basic_salary || 0,
      p.present_days || 0,
      p.late_days || 0,
      p.overtime_amount || 0,
      p.bonus || 0,
      p.late_penalty || 0,
      p.leave_deduction || 0,
      p.other_deduction || 0,
      p.net_salary || 0,
      `"${p.status || 'Pending'}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Payroll_Register_${month}_${year}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded Payroll_Register_${month}_${year}.csv`);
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
            Calculates monthly salary based on exact attendance days, overtime hours, late
            penalties, and leave deductions.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <button
            onClick={exportPayrollCSV}
            className="flex items-center gap-2 px-3.5 py-2.5 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
            title="Export all payroll records to CSV"
          >
            <LuFileSpreadsheet size={16} className="text-[#00B8B0]" />
            <span>Export CSV</span>
          </button>
          {hasPermission('payroll.generate') && (
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              <LuZap size={16} /> {loading ? 'Computing...' : 'Generate Payroll'}
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="app-card p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Formula Basis
          </div>
          <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">
            Basic + OT + Bonus - Deductions
          </div>
        </div>
        <div className="app-card p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Selected Period
          </div>
          <div className="text-xl font-extrabold text-[#00B8B0] mt-0.5">
            {month} {year}
          </div>
        </div>
        <div className="app-card p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Processed Staff
          </div>
          <div className="text-xl font-extrabold text-[#10B981] mt-0.5">
            {payrolls.length} Payslips
          </div>
        </div>
        <div className="app-card p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Net Payout
          </div>
          <div className="text-xl font-extrabold text-[#19D8E5] mt-0.5">
            ₹{payrolls.reduce((sum, p) => sum + (p.net_salary || 0), 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="app-card p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-[#24566B]">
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
          <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/60">
            {payrolls.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400 font-medium">
                  No payroll records found for the selected period. Click "Generate Payroll" to
                  calculate.
                </td>
              </tr>
            ) : (
              payrolls.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-[#082B40]/40 transition"
                >
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">
                          {p.employee_name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {p.department}
                        </div>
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
                  <td className="py-3.5 align-middle text-center font-bold text-[#00B8B0]">
                    +₹{p.bonus}
                  </td>
                  <td className="py-3.5 align-middle text-center font-bold text-rose-600 dark:text-rose-400">
                    -₹
                    {(p.late_penalty + p.leave_deduction + p.other_deduction).toLocaleString(
                      'en-IN'
                    )}
                  </td>
                  <td className="py-3.5 align-middle text-center font-extrabold text-[#00B8B0] text-sm">
                    ₹{p.net_salary?.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${
                        p.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleDownloadPayslip(p)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition"
                        title="Download Payslip PDF"
                      >
                        <LuDownload size={15} />
                      </button>
                      {p.status !== 'Paid' && hasPermission('payroll.update') && (
                        <button
                          onClick={() => handleMarkPaid(p.id)}
                          className="px-2.5 py-1 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-lg font-bold text-[11px] shadow-xs transition"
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

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#00B8B0] text-white shadow-xl text-xs font-bold border border-teal-400">
          <LuCheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Payroll;
