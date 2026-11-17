import React, { useState, useEffect } from 'react';
import { LuDownload, LuCircleCheck as LuCheckCircle2 } from 'react-icons/lu';
import { getMyPayroll } from '../../services/employee/employeeService';
import { downloadPayslipPDF } from '../../utils/payslipGenerator';

const MyPayroll = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getMyPayroll();
        if (res?.data) setPayrolls(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  const handleDownload = (p) => {
    try {
      downloadPayslipPDF(p);
      showToast(`Downloaded payslip for ${p.month} ${p.year}`);
    } catch (err) {
      alert('Failed to generate payslip PDF: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Payslips & Compensation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Itemized salary breakdown based on monthly attendance, overtime, bonuses, and deductions.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {payrolls.map((p) => (
          <div
            key={p.id}
            className="app-card p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    {p.month} {p.year}
                  </h3>
                  <span className="text-[11px] text-slate-400">Monthly Compensation Slip</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                    p.status === 'Paid'
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {p.status}
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#082B40] border border-slate-100 dark:border-[#24566B] p-4 rounded-xl space-y-2 text-xs mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Basic Salary:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ₹{parseFloat(p.basic_salary).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Overtime Pay ({p.overtime_hours} hrs):</span>
                  <span className="font-bold">
                    +₹{parseFloat(p.overtime_amount).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#00B8B0]">
                  <span>Performance Bonus:</span>
                  <span className="font-bold">+₹{parseFloat(p.bonus).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-400">
                  <span>Deductions & Penalties:</span>
                  <span className="font-bold">
                    -₹
                    {(
                      parseFloat(p.late_penalty || 0) +
                      parseFloat(p.leave_deduction || 0) +
                      parseFloat(p.other_deduction || 0)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-[#24566B] pt-2 text-sm text-[#00B8B0] font-extrabold">
                  <span>Net Take-Home:</span>
                  <span>₹{parseFloat(p.net_salary).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDownload(p)}
              className="w-full py-2.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center justify-center gap-2"
            >
              <LuDownload size={15} />
              <span>Download Payslip PDF</span>
            </button>
          </div>
        ))}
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

export default MyPayroll;
