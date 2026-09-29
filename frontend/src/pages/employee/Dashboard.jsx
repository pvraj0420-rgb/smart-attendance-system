import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  QrCode,
  Radio,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  AlertCircle
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { getEmployeeDashboard, clockIn, clockOut } from '../../services/employee/employeeService';
import GPSGeofenceModal from '../../components/GPSGeofenceModal';
import QRScannerModal from '../../components/QRScannerModal';
import RFIDCardModal from '../../components/RFIDCardModal';
import { getTimeGreeting } from '../../utils/greeting';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Punch modals
  const [gpsModalOpen, setGpsModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [rfidModalOpen, setRfidModalOpen] = useState(false);
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    try {
      const res = await getEmployeeDashboard();
      if (res?.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const todayAtt = data?.todayAttendance;
  const hasCheckedIn = Boolean(todayAtt?.check_in && todayAtt.check_in !== '--');
  const hasCheckedOut = Boolean(todayAtt?.check_out && todayAtt.check_out !== '--');

  const showNotification = (msg, isError = false) => {
    setFeedbackMsg({ text: msg, isError });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const handleManualCheckIn = async () => {
    setActionLoading(true);
    try {
      const res = await clockIn({ attendance_method: 'manual' });
      showNotification(res?.message || 'Check-in successful!');
      fetchDashboard();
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
      fetchDashboard();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Check-out failed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleModalPunchSuccess = async (punchData) => {
    try {
      const res = await clockIn(punchData);
      showNotification(res?.message || 'Punched in successfully!');
      fetchDashboard();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Punch failed', true);
    }
  };

  const emp = data?.employee || { name: user?.name || 'Employee', branch: 'Assigned Branch', shift: 'Standard Shift' };
  const stats = data?.stats || { presentDaysThisMonth: 0, leaveBalance: 0, workingHoursThisMonth: '0h 0m', todayStatus: 'Not Punched' };
  const timeGreeting = getTimeGreeting(emp.name || user?.name || 'Employee');

  return (
    <div className="space-y-6">
      {/* Dynamic Time-Based Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {timeGreeting.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {timeGreeting.subtitle} • Assigned Shift: {emp.shift}
          </p>
        </div>
        <div className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <Calendar size={16} className="text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Toast Feedback Notification */}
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

      {/* Main Punch Kiosk Card */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold tracking-wider text-blue-300 uppercase">
              TODAY'S ATTENDANCE STATUS
            </span>
            <div className="flex items-center gap-3 mt-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {hasCheckedIn
                  ? hasCheckedOut
                    ? `Completed: ${todayAtt.check_in} – ${todayAtt.check_out}`
                    : `Checked In at ${todayAtt.check_in}`
                  : 'Not Checked In Yet'}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                  hasCheckedOut
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                    : hasCheckedIn
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}
              >
                {hasCheckedOut
                  ? '🔵 Completed'
                  : hasCheckedIn
                  ? '🟢 Working'
                  : '🟡 Not Punched'}
              </span>
            </div>
            <p className="text-xs text-blue-200/80 mt-1.5">
              Shift Timings: 09:00 AM – 06:00 PM • Grace Period: 15 mins
            </p>
          </div>

          {/* Punch Details Info Box */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-xs space-y-1.5 min-w-[200px]">
            <div className="flex justify-between">
              <span className="text-blue-200">Method:</span>
              <span className="font-bold text-white">{todayAtt?.attendance_method || 'Manual / GPS'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200">Working Hours:</span>
              <span className="font-bold text-emerald-300">{todayAtt?.working_hours || (hasCheckedIn ? 'In Progress' : '--')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200">Status:</span>
              <span className="font-bold text-white">{todayAtt?.status || 'Pending'}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons Section */}
        <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
          {/* Primary Manual Check-In Button */}
          <button
            onClick={handleManualCheckIn}
            disabled={hasCheckedIn || actionLoading}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
              !hasCheckedIn
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-lg cursor-pointer'
                : 'bg-slate-700/50 text-slate-400 border border-slate-600/40 cursor-not-allowed'
            }`}
          >
            <LogIn size={16} />
            <span>{hasCheckedIn ? `Checked In (${todayAtt?.check_in})` : 'Check In'}</span>
          </button>

          {/* Primary Manual Check-Out Button */}
          <button
            onClick={handleManualCheckOut}
            disabled={!hasCheckedIn || hasCheckedOut || actionLoading}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
              hasCheckedIn && !hasCheckedOut
                ? 'bg-rose-600 hover:bg-rose-500 text-white hover:shadow-lg cursor-pointer'
                : 'bg-slate-700/50 text-slate-400 border border-slate-600/40 cursor-not-allowed'
            }`}
          >
            <LogOut size={16} />
            <span>{hasCheckedOut ? `Checked Out (${todayAtt?.check_out})` : 'Check Out'}</span>
          </button>

          {/* Alternative Methods (Available when not checked in) */}
          {!hasCheckedIn && (
            <>
              <div className="h-6 w-px bg-white/20 hidden sm:block mx-1" />
              <button
                onClick={() => setGpsModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/15 transition"
              >
                <MapPin size={15} className="text-blue-300" />
                <span>GPS Geofence</span>
              </button>
              <button
                onClick={() => setQrModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/15 transition"
              >
                <QrCode size={15} className="text-emerald-300" />
                <span>Scan QR</span>
              </button>
              <button
                onClick={() => setRfidModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/15 transition"
              >
                <Radio size={15} className="text-purple-300" />
                <span>RFID Tap</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Present Days (This Month)</div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {stats.presentDaysThisMonth} Days
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Working Hours</div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {stats.workingHoursThisMonth}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Leave Balance</div>
          <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">
            {stats.leaveBalance} Days
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Late Entries</div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
            {stats.lateDaysThisMonth || 0}
          </div>
        </div>
      </div>

      {/* Attendance History & Upcoming Holidays */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Timeline */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">My Recent Punches</h3>
            <button
              onClick={() => navigate('/employee/attendance')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View Full Calendar
            </button>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3.5 font-semibold text-left">Date</th>
                <th className="pb-3.5 font-semibold text-left">Check In</th>
                <th className="pb-3.5 font-semibold text-left">Check Out</th>
                <th className="pb-3.5 font-semibold text-left">Working Hours</th>
                <th className="pb-3.5 font-semibold text-center">Method</th>
                <th className="pb-3.5 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {(!data?.recentAttendance || data.recentAttendance.length === 0) ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                    No recent attendance logs recorded yet.
                  </td>
                </tr>
              ) : (
                data.recentAttendance.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.attendance_date}</td>
                    <td className="py-3.5 align-middle text-slate-700 dark:text-slate-300 font-extrabold">{r.check_in || '--'}</td>
                    <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400">{r.check_out || '--'}</td>
                    <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400 font-medium">{r.working_hours || '--'}</td>
                    <td className="py-3.5 align-middle text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {r.attendance_method}
                      </span>
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${
                          r.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                            : r.status === 'Late'
                            ? 'bg-amber-50 text-amber-600 border-amber-200'
                            : 'bg-rose-50 text-rose-600 border-rose-200'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Upcoming Holidays */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Upcoming Holidays</h3>
              <button
                onClick={() => navigate('/employee/holidays')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {data?.upcomingHolidays?.map((h) => (
                <div key={h.id} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 leading-none">
                      {h.day || '15'}
                    </span>
                    <span className="text-[9px] font-bold text-blue-400 dark:text-blue-300 uppercase leading-none mt-0.5">
                      {h.month || 'AUG'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{h.name}</h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{h.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <GPSGeofenceModal
        isOpen={gpsModalOpen}
        onClose={() => setGpsModalOpen(false)}
        branchData={{
          name: emp.branch,
          latitude: emp.branch_latitude,
          longitude: emp.branch_longitude,
          geofence_radius: emp.geofence_radius
        }}
        onPunchSuccess={handleModalPunchSuccess}
      />

      <QRScannerModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onScanSuccess={(token) => handleModalPunchSuccess({ qr_token: token, attendance_method: 'QR_CODE' })}
      />

      <RFIDCardModal
        isOpen={rfidModalOpen}
        onClose={() => setRfidModalOpen(false)}
        onPunchSuccess={handleModalPunchSuccess}
      />
    </div>
  );
};

export default Dashboard;
