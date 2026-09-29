import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, MapPin, QrCode, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getMyAttendanceHistory, clockIn, clockOut } from '../../services/employee/employeeService';
import GPSGeofenceModal from '../../components/GPSGeofenceModal';
import QRScannerModal from '../../components/QRScannerModal';
import RFIDCardModal from '../../components/RFIDCardModal';

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [gpsModalOpen, setGpsModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [rfidModalOpen, setRfidModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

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

  const handleManualCheckIn = async () => {
    setActionLoading(true);
    try {
      const res = await clockIn({ attendance_method: 'manual' });
      showNotification(res?.message || 'Check-in successful!');
      fetchHistory();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Check-in failed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleManualCheckOut = async () => {
    if (!window.confirm('Are you sure you want to Check Out for today?')) return;
    setActionLoading(true);
    try {
      const res = await clockOut({ attendance_method: 'manual' });
      showNotification(res?.message || 'Check-out successful!');
      fetchHistory();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Check-out failed', true);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Attendance Punch & History
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Punch daily check-in/out manually or via GPS/QR scanner, and review monthly log records.
          </p>
        </div>

        {/* Action Button Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Check In Button */}
          <button
            onClick={handleManualCheckIn}
            disabled={hasCheckedIn || actionLoading}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              !hasCheckedIn
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-md'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-300 dark:border-slate-700'
            }`}
          >
            <LogIn size={15} />
            <span>{hasCheckedIn ? `Checked In (${todayRecord?.check_in})` : 'Check In'}</span>
          </button>

          {/* Check Out Button */}
          <button
            onClick={handleManualCheckOut}
            disabled={!hasCheckedIn || hasCheckedOut || actionLoading}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              hasCheckedIn && !hasCheckedOut
                ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer shadow-md'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-300 dark:border-slate-700'
            }`}
          >
            <LogOut size={15} />
            <span>{hasCheckedOut ? `Checked Out (${todayRecord?.check_out})` : 'Check Out'}</span>
          </button>

          {/* Modal Punch Triggers */}
          {!hasCheckedIn && (
            <>
              <button
                onClick={() => setGpsModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold transition hover:bg-blue-100"
              >
                <MapPin size={14} /> GPS Punch
              </button>
              <button
                onClick={() => setQrModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs hover:border-blue-500 transition"
              >
                <QrCode size={14} className="text-blue-600 dark:text-blue-400" /> Scan QR
              </button>
            </>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2.5 animate-pop-in ${
            feedbackMsg.isError
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {feedbackMsg.isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Date</th>
              <th className="pb-3.5 font-semibold text-left">Check In</th>
              <th className="pb-3.5 font-semibold text-left">Check Out</th>
              <th className="pb-3.5 font-semibold text-left">Working Hours</th>
              <th className="pb-3.5 font-semibold text-center">Method</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
              <th className="pb-3.5 font-semibold text-left">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {history.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                  No attendance history logs found for this period.
                </td>
              </tr>
            ) : (
              history.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white whitespace-nowrap">{rec.attendance_date}</td>
                  <td className="py-3.5 align-middle text-slate-700 dark:text-slate-300 font-extrabold">{rec.check_in || '--'}</td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400">{rec.check_out || '--'}</td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400 font-medium">{rec.working_hours || '--'}</td>
                  <td className="py-3.5 align-middle text-center">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {rec.attendance_method}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(rec.status)}`}>
                      {rec.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-slate-500 dark:text-slate-400">{rec.remarks || 'Standard punch'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <GPSGeofenceModal
        isOpen={gpsModalOpen}
        onClose={() => setGpsModalOpen(false)}
        onPunchSuccess={handlePunchSuccess}
      />
      <QRScannerModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onScanSuccess={(token) => handlePunchSuccess({ qr_token: token, attendance_method: 'QR_CODE' })}
      />
      <RFIDCardModal
        isOpen={rfidModalOpen}
        onClose={() => setRfidModalOpen(false)}
        onPunchSuccess={handlePunchSuccess}
      />
    </div>
  );
};

export default Attendance;
