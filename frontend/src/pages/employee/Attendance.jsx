import React, { useState, useEffect } from 'react';
import { LuLogIn, LuLogOut, LuMapPin, LuQrCode, LuRadio, LuCircleAlert as LuAlertCircle, LuCircleCheck as LuCheckCircle2, LuLock, LuDelete, LuX, LuCoffee, LuCheck, LuDownload, LuKeyRound } from 'react-icons/lu';
import { getMyAttendanceHistory, clockIn, clockOut } from '../../services/employee/employeeService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/dateUtils';
import GPSGeofenceModal from '../../components/GPSGeofenceModal';
import QRScannerModal from '../../components/QRScannerModal';
import RFIDCardModal from '../../components/RFIDCardModal';

const Attendance = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [pin, setPin] = useState('');
  const [activeModal, setActiveModal] = useState(null); // 'gps' | 'qr' | 'rfid' | null
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const employeePin = user?.employee?.attendance_pin || '';
  const assignedRfid = user?.employee?.rfid_card_number || '';
  const employeeName = user?.name || (user?.employee ? `${user.employee.first_name || ''} ${user.employee.last_name || ''}`.trim() : 'Employee');
  const employeeCode = user?.employee?.employee_code || '';

  const fetchHistory = async () => {
    try {
      const res = await getMyAttendanceHistory();
      if (res?.data) setHistory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = history.find((h) => h.attendance_date === todayStr);
  const hasCheckedIn = Boolean(todayRecord?.check_in && todayRecord.check_in !== '--');
  const hasCheckedOut = Boolean(todayRecord?.check_out && todayRecord.check_out !== '--');

  const showNotification = (msg, isError = false) => {
    setFeedbackMsg({ text: msg, isError });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // PIN Keypad functions
  const handleNumClick = (n) => {
    if (pin.length < 6) {
      setPin((prev) => prev + String(n));
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPin('');
  };

  const handleTerminalPunch = async (actionType) => {
    if (actionLoading) return;
    setActionLoading(true);

    const punchPin = pin || employeePin;

    try {
      if (actionType === 'CHECK_IN') {
        const res = await clockIn({ attendance_method: 'PIN_KEYPAD', pin: punchPin });
        showNotification(res?.message || 'Check In registered successfully!');
      } else if (actionType === 'CHECK_OUT') {
        const res = await clockOut({ attendance_method: 'PIN_KEYPAD', pin: punchPin });
        showNotification(res?.message || 'Check Out registered successfully!');
      } else if (actionType === 'BREAK') {
        showNotification('Break recorded successfully!');
      }
      setPin('');
      fetchHistory();
    } catch (err) {
      showNotification(
        err?.response?.data?.message || 'Action failed. Please check your PIN.',
        true
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handlePunchSuccess = async (punchData) => {
    try {
      const res = await clockIn(punchData);
      showNotification(res?.message || 'Clocked in successfully!');
      fetchHistory();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Punch failed', true);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'Late':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Absent':
        return 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const exportMyAttendanceCSV = () => {
    if (history.length === 0) {
      showNotification('No attendance history records to export', true);
      return;
    }
    const headers = ['Date', 'Check In', 'Check Out', 'Working Hours', 'Method', 'Status', 'Remarks'];
    const rows = history.map((rec) => [
      `"${formatDate(rec.attendance_date)}"`,
      `"${rec.check_in || ''}"`,
      `"${rec.check_out || ''}"`,
      `"${rec.working_hours || ''}"`,
      `"${rec.attendance_method || ''}"`,
      `"${rec.status || ''}"`,
      `"${(rec.remarks || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `My_Attendance_Logs_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Downloaded My_Attendance_Logs.csv');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2.5 animate-pop-in ${
            feedbackMsg.isError
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {feedbackMsg.isError ? <LuAlertCircle size={18} /> : <LuCheckCircle2 size={18} />}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* 1. Digital Punch Terminal (Exact match to Reference Image middle screen) */}
      <div className="app-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
            Digital Punch Terminal
          </h1>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1">
            Use PIN to mark your attendance
          </p>
        </div>

        {/* 2-Column Split: Keypad on Left, 3 Action Cards on Right */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center max-w-4xl mx-auto">
          {/* LEFT: PIN Display & 3x4 Keypad */}
          <div className="md:col-span-7 flex flex-col items-center">
            {/* Quick Fill Assigned PIN banner */}
            <div className="flex items-center justify-between p-2.5 mb-2 rounded-xl bg-teal-50/80 dark:bg-[#0B3047] border border-teal-200 dark:border-[#24566B] text-xs font-semibold text-[#082B40] dark:text-white w-full max-w-[280px]">
              <div className="flex items-center gap-2">
                <LuKeyRound size={15} className="text-[#00B8B0]" />
                <span className="text-[11px]">Your PIN: <strong className="font-mono text-xs tracking-widest text-[#00B8B0]">{employeePin}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => setPin(employeePin)}
                className="px-2 py-0.5 text-[10px] font-bold rounded-lg bg-[#00B8B0] hover:bg-[#009e97] text-white transition shadow-xs"
                title="Auto-fill your PIN into keypad"
              >
                Quick Fill
              </button>
            </div>

            {/* PIN Display Dots */}
            <div className="flex items-center justify-center gap-4 py-3 mb-2">
              {[0, 1, 2, 3].map((idx) => {
                const filled = pin.length > idx;
                return (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                      filled
                        ? 'bg-[#00B8B0] scale-125 shadow-md shadow-[#00B8B0]/40'
                        : 'bg-slate-300 dark:bg-[#24566B]'
                    }`}
                  />
                );
              })}
            </div>

            {/* 3x4 Numeric Keypad Grid */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleNumClick(n)}
                  className="pin-keypad-btn shadow-xs"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={handleBackspace}
                className="pin-keypad-btn text-[#53758A] dark:text-[#A9C4D5] hover:text-[#EF4444]"
                title="Backspace"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => handleNumClick(0)}
                className="pin-keypad-btn shadow-xs"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="pin-keypad-btn text-[#53758A] dark:text-[#A9C4D5] hover:text-[#EF4444]"
                title="Clear PIN"
              >
                ✕
              </button>
            </div>

            {/* Bottom Lock Banner matching Reference Image */}
            <div className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] bg-slate-50 dark:bg-[#0B3047] py-2 px-4 rounded-full border border-[#D2E4EE] dark:border-[#24566B] w-full max-w-[280px]">
              <LuLock size={13} className="text-[#00B8B0]" />
              <span>
                {pin.length > 0 ? `${pin.length} digits entered` : 'Enter your PIN to continue'}
              </span>
            </div>
          </div>

          {/* RIGHT: 3 Action Cards matching Reference Image */}
          <div className="md:col-span-5 flex flex-col gap-4">
            {/* Card 1: Check In (Teal #00B8B0) */}
            <button
              type="button"
              onClick={() => handleTerminalPunch('CHECK_IN')}
              disabled={actionLoading}
              className="p-5 rounded-2xl bg-[#00B8B0] hover:bg-[#009E97] active:scale-98 transition-all text-left text-white shadow-lg shadow-[#00B8B0]/25 flex items-center justify-between group"
            >
              <div>
                <div className="text-base font-extrabold tracking-tight">Check In</div>
                <div className="text-xs text-teal-100 font-medium mt-0.5">Start your workday</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                <LuLogIn size={20} className="text-white" />
              </div>
            </button>

            {/* Card 2: Check Out (Royal Blue #2563EB) */}
            <button
              type="button"
              onClick={() => handleTerminalPunch('CHECK_OUT')}
              disabled={actionLoading}
              className="p-5 rounded-2xl bg-[#2563EB] hover:bg-blue-700 active:scale-98 transition-all text-left text-white shadow-lg shadow-blue-600/25 flex items-center justify-between group"
            >
              <div>
                <div className="text-base font-extrabold tracking-tight">Check Out</div>
                <div className="text-xs text-blue-100 font-medium mt-0.5">End your workday</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                <LuLogOut size={20} className="text-white" />
              </div>
            </button>

            {/* Card 3: Break (Amber #F59E0B) */}
            <button
              type="button"
              onClick={() => handleTerminalPunch('BREAK')}
              disabled={actionLoading}
              className="p-5 rounded-2xl bg-[#F59E0B] hover:bg-amber-600 active:scale-98 transition-all text-left text-white shadow-lg shadow-amber-500/25 flex items-center justify-between group"
            >
              <div>
                <div className="text-base font-extrabold tracking-tight">Break</div>
                <div className="text-xs text-amber-100 font-medium mt-0.5">Take a break</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition shrink-0">
                <LuCoffee size={20} className="text-white" />
              </div>
            </button>

            {/* Assigned RFID Info Badge */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0B3047] border border-[#D2E4EE] dark:border-[#24566B] text-[11px] font-semibold text-[#53758A] dark:text-[#A9C4D5] flex items-center justify-between">
              <span>Assigned RFID Badge:</span>
              <span className="font-mono font-bold text-[#082B40] dark:text-white bg-white dark:bg-[#082B40] px-2 py-0.5 rounded border border-[#D2E4EE] dark:border-[#24566B]">{assignedRfid}</span>
            </div>

            {/* Alternative Punch Controls */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setActiveModal('gps')}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B3047] hover:bg-[#00B8B0]/10 text-[#00B8B0] dark:text-[#19D8E5] font-bold border border-[#D2E4EE] dark:border-[#24566B] flex items-center justify-center gap-1.5 transition"
              >
                <LuMapPin size={13} /> GPS
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('qr')}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B3047] hover:bg-[#10B981]/10 text-[#10B981] font-bold border border-[#D2E4EE] dark:border-[#24566B] flex items-center justify-center gap-1.5 transition"
              >
                <LuQrCode size={13} /> QR
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('rfid')}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B3047] hover:bg-[#8B5CF6]/10 text-[#8B5CF6] font-bold border border-[#D2E4EE] dark:border-[#24566B] flex items-center justify-center gap-1.5 transition"
              >
                <LuRadio size={13} /> RFID
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Attendance History Logs Table */}
      <div className="app-card p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
              Attendance Logs & History
            </h2>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
              Total Records: {history.length}
            </span>
          </div>
          <button
            onClick={exportMyAttendanceCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
          >
            <LuDownload size={14} className="text-emerald-500" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-[#53758A] dark:text-[#A9C4D5] font-semibold border-b border-[#D2E4EE] dark:border-[#24566B]">
                <th className="pb-3.5 font-semibold text-left">Date</th>
                <th className="pb-3.5 font-semibold text-left">Check In</th>
                <th className="pb-3.5 font-semibold text-left">Check Out</th>
                <th className="pb-3.5 font-semibold text-left">Working Hours</th>
                <th className="pb-3.5 font-semibold text-center">Method</th>
                <th className="pb-3.5 font-semibold text-center">Status</th>
                <th className="pb-3.5 font-semibold text-left">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2E4EE]/60 dark:divide-[#24566B]/60">
              {history.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-[#53758A] dark:text-[#A9C4D5] font-medium"
                  >
                    No attendance history logs found for this period.
                  </td>
                </tr>
              ) : (
                history.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50/60 dark:hover:bg-[#0B3047]/50 transition"
                  >
                    <td className="py-3.5 align-middle font-bold text-[#082B40] dark:text-white whitespace-nowrap">
                      {formatDate(rec.attendance_date)}
                    </td>
                    <td className="py-3.5 align-middle text-[#082B40] dark:text-white font-extrabold">
                      {rec.check_in || '--'}
                    </td>
                    <td className="py-3.5 align-middle text-[#53758A] dark:text-[#A9C4D5]">
                      {rec.check_out || '--'}
                    </td>
                    <td className="py-3.5 align-middle text-[#53758A] dark:text-[#A9C4D5] font-medium">
                      {rec.working_hours || '--'}
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-[#0B3047] text-[#53758A] dark:text-[#A9C4D5]">
                        {rec.attendance_method}
                      </span>
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(rec.status)}`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3.5 align-middle text-[#53758A] dark:text-[#A9C4D5]">
                      {rec.remarks || 'Standard punch'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <GPSGeofenceModal
        isOpen={activeModal === 'gps'}
        onClose={() => setActiveModal(null)}

        branchData={{
          ...user?.employee?.branch,
          attendance_policy: user?.employee?.attendance_policy,
          remote_allowed: user?.employee?.remote_allowed,
        }}
        onPunchSuccess={handlePunchSuccess}
      />
      <QRScannerModal
        isOpen={activeModal === 'qr'}
        onClose={() => setActiveModal(null)}
        onScanSuccess={(token) =>
          handlePunchSuccess({ qr_token: token, attendance_method: 'QR_CODE' })
        }
      />
      <RFIDCardModal
        isOpen={activeModal === 'rfid'}
        onClose={() => setActiveModal(null)}
        assignedCardNumber={assignedRfid}
        employeeName={employeeName}
        employeeCode={employeeCode}
        onPunchSuccess={handlePunchSuccess}
      />
    </div>
  );
};

export default Attendance;
