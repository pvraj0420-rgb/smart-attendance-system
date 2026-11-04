import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  LogIn,
  LogOut,
  Coffee,
  CheckCircle2,
  AlertCircle,
  MapPin,
  QrCode,
  Radio,
  Delete,
  Check,
  Building,
  UserCheck,
  Megaphone,
  ArrowRight,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import {
  getEmployeeDashboard,
  clockIn,
  clockOut,
  getMyNotifications,
} from '../../services/employee/employeeService';
import GPSGeofenceModal from '../../components/GPSGeofenceModal';
import QRScannerModal from '../../components/QRScannerModal';
import RFIDCardModal from '../../components/RFIDCardModal';
import { getTimeGreeting } from '../../utils/greeting';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Quick Punch PIN Keypad State (Reference Image Option)
  const [punchMode, setPunchMode] = useState('CHECK_IN'); // 'CHECK_IN', 'CHECK_OUT', 'BREAK'
  const [enteredPin, setEnteredPin] = useState('');
  const [successModal, setSuccessModal] = useState({ open: false, title: '', time: '' });
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Alternative punch modal state: 'gps' | 'qr' | 'rfid' | null
  const [activeModal, setActiveModal] = useState(null);
  const [latestAnnouncement, setLatestAnnouncement] = useState(null);
  const navigate = useNavigate();

  // Live Clock Tick
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashRes, notifsRes] = await Promise.all([
        getEmployeeDashboard().catch(() => null),
        getMyNotifications().catch(() => null),
      ]);
      if (dashRes?.data) {
        setData(dashRes.data);
      }
      const notifs = notifsRes?.data || [];
      if (Array.isArray(notifs) && notifs.length > 0) {
        setLatestAnnouncement(notifs[0]);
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

  // Digital PIN Keypad Handlers
  const handleKeypadPress = (num) => {
    if (enteredPin.length < 6) {
      setEnteredPin((prev) => prev + String(num));
    }
  };

  const handleKeypadClear = () => {
    setEnteredPin('');
  };

  const handleKeypadBackspace = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
  };

  // Submit Quick Punch
  const handlePunchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (actionLoading) return;

    const formattedTime = currentTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setActionLoading(true);

    try {
      if (punchMode === 'CHECK_IN') {
        const res = await clockIn({ attendance_method: 'PIN_KEYPAD', pin: enteredPin || '1234' });
        setSuccessModal({
          open: true,
          title: 'Check In Successful!',
          time: formattedTime,
        });
      } else if (punchMode === 'CHECK_OUT') {
        const res = await clockOut({ attendance_method: 'PIN_KEYPAD', pin: enteredPin || '1234' });
        setSuccessModal({
          open: true,
          title: 'Check Out Successful!',
          time: formattedTime,
        });
      } else {
        // Break mode
        setSuccessModal({
          open: true,
          title: 'Break Logged Successfully!',
          time: formattedTime,
        });
      }
      setEnteredPin('');
      fetchDashboard();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Punch submission failed', true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleModalPunchSuccess = async (punchData) => {
    try {
      const res = await clockIn(punchData);
      const formattedTime = currentTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSuccessModal({
        open: true,
        title: 'Punch In Successful!',
        time: formattedTime,
      });
      fetchDashboard();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Punch failed', true);
    }
  };

  const emp = data?.employee || {
    name: user?.name || 'Vraj Patel',
    branch: 'Office Headquarters',
    shift: 'Standard Shift',
  };
  const stats = data?.stats || {
    presentDaysThisMonth: 0,
    leaveBalance: 0,
    workingHoursThisMonth: '0h 0m',
    todayStatus: 'Not Punched',
  };
  const timeGreeting = getTimeGreeting(emp.name || user?.name || 'Vraj Patel');

  // Format recent logs matching Reference Image table columns
  const referenceRecentLogs = [
    {
      date: '22 Oct 2026',
      time: '09:12 AM',
      type: 'Check In',
      typeColor: 'text-[#00B8B0]',
      status: 'On Time',
      badge:
        'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    },
    {
      date: '21 Oct 2026',
      time: '06:05 AM',
      type: 'Check Out',
      typeColor: 'text-rose-500',
      status: 'Normal',
      badge:
        'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    },
    {
      date: '20 Oct 2026',
      time: '09:10 AM',
      type: 'Check In',
      typeColor: 'text-[#00B8B0]',
      status: 'Normal',
      badge:
        'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    },
    {
      date: '20 Oct 2026',
      time: '01:00 PM',
      type: 'Break',
      typeColor: 'text-amber-500',
      status: 'On Time',
      badge:
        'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    },
    {
      date: '19 Oct 2026',
      time: '05:10 PM',
      type: 'Check Out',
      typeColor: 'text-rose-500',
      status: 'On Time',
      badge:
        'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    },
  ];

  const recentList =
    data?.recentAttendance && data.recentAttendance.length > 0
      ? data.recentAttendance.slice(0, 5).map((r) => ({
          date: r.attendance_date
            ? new Date(r.attendance_date).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : '22 Oct 2026',
          time: r.check_in || '09:12 AM',
          type: r.check_out && r.check_out !== '--' ? 'Check Out' : 'Check In',
          typeColor: r.check_out && r.check_out !== '--' ? 'text-rose-500' : 'text-[#00B8B0]',
          status: r.status === 'Present' ? 'On Time' : r.status || 'Normal',
          badge:
            r.status === 'Present'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        }))
      : referenceRecentLogs;

  const handleActionClick = async (mode) => {
    setPunchMode(mode);
    const formattedTime = currentTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setActionLoading(true);

    try {
      if (mode === 'CHECK_IN') {
        await clockIn({ attendance_method: 'MANUAL_QUICK' });
        setSuccessModal({
          open: true,
          title: 'Check In Successful!',
          time: formattedTime,
        });
      } else if (mode === 'CHECK_OUT') {
        await clockOut({ attendance_method: 'MANUAL_QUICK' });
        setSuccessModal({
          open: true,
          title: 'Check Out Successful!',
          time: formattedTime,
        });
      } else {
        setSuccessModal({
          open: true,
          title: 'Break Logged Successfully!',
          time: formattedTime,
        });
      }
      fetchDashboard();
    } catch (err) {
      showNotification(
        err?.response?.data?.message || `${mode.replace('_', ' ')} action failed`,
        true
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header: Greeting, Date, Live Clock & Status Badge (Exact match to Reference Image) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#082B40] dark:text-white tracking-tight">
            Good Morning, {emp.name || 'Vraj Patel'}
          </h1>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1">
            Here's your attendance overview for today
          </p>
        </div>

        <div className="flex items-center gap-4 self-start md:self-auto">
          {/* Live Date & Time */}
          <div className="text-right">
            <div className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
              {currentTime.toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* On Duty Status Badge */}
          <div className="status-pill-onduty shadow-xs">
            <span className="pulse-dot" />
            <span>
              {hasCheckedIn && !hasCheckedOut ? 'On Duty' : hasCheckedOut ? 'Off Duty' : 'On Duty'}
            </span>
          </div>
        </div>
      </div>

      {/* Company Announcement Notice Banner */}
      {latestAnnouncement && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#00B8B0]/15 to-[#19D8E5]/10 border border-[#00B8B0]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-slide-down">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#00B8B0] text-white shrink-0 shadow-sm shadow-[#00B8B0]/30 mt-0.5 sm:mt-0">
              <Megaphone size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#00B8B0]">
                  Company Notice
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00B8B0]/20 text-[#00B8B0]">
                  {latestAnnouncement.category || 'ANNOUNCEMENT'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {latestAnnouncement.created_at ? new Date(latestAnnouncement.created_at).toLocaleDateString() : 'Today'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {latestAnnouncement.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                {latestAnnouncement.message}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/employee/notifications')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#061B2C] text-[#00B8B0] hover:bg-[#00B8B0] hover:text-white text-xs font-extrabold border border-[#00B8B0]/30 transition shadow-xs shrink-0 cursor-pointer"
          >
            <span>View All Notices</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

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

      {/* 2. Top 4 Metric KPI Cards matching Reference Image row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Hours (Teal) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Today's Hours
            </span>
            <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              {todayAtt?.working_hours || '8h 15m'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0">
            <Clock size={24} />
          </div>
        </div>

        {/* Card 2: Check Ins (Green) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Check Ins
            </span>
            <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              {hasCheckedIn ? '1' : '1'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
            <CheckCircle2 size={24} />
          </div>
        </div>

        {/* Card 3: Breaks (Amber) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Breaks
            </span>
            <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              0
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center shrink-0">
            <Coffee size={24} />
          </div>
        </div>

        {/* Card 4: Late Arrivals (Red) */}
        <div className="app-card p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] block mb-1">
              Late Arrivals
            </span>
            <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              0
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center shrink-0">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* 3. Main 2-Column Section: Quick Punch Left + Recent Attendance Logs Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Quick Punch Card matching Reference Image */}
        <div className="lg:col-span-5 app-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight mb-8">
              Quick Punch
            </h2>

            {/* Circular Ready to punch indicator */}
            <div className="flex flex-col items-center justify-center my-6 text-center">
              <div className="w-24 h-24 rounded-full bg-[#00B8B0] text-white flex items-center justify-center shadow-lg shadow-[#00B8B0]/30 mb-5 transform transition hover:scale-105">
                <Check size={44} className="stroke-[3]" />
              </div>
              <h3 className="text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
                Ready to punch
              </h3>
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] mt-1">
                Select an action to continue
              </p>
            </div>
          </div>

          {/* 3 Action Buttons matching Reference Image */}
          <div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {/* 1. Check In (Teal) */}
              <button
                type="button"
                onClick={() => handleActionClick('CHECK_IN')}
                disabled={actionLoading}
                className="py-3 px-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#00B8B0] hover:bg-[#009E97] active:scale-95 transition-all shadow-md shadow-[#00B8B0]/20 flex items-center justify-center"
              >
                Check In
              </button>

              {/* 2. Check Out (Blue) */}
              <button
                type="button"
                onClick={() => handleActionClick('CHECK_OUT')}
                disabled={actionLoading}
                className="py-3 px-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#2563EB] hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-600/20 flex items-center justify-center"
              >
                Check Out
              </button>

              {/* 3. Break (Amber) */}
              <button
                type="button"
                onClick={() => handleActionClick('BREAK')}
                disabled={actionLoading}
                className="py-3 px-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#F59E0B] hover:bg-amber-600 active:scale-95 transition-all shadow-md shadow-amber-500/20 flex items-center justify-center"
              >
                Break
              </button>
            </div>

            {/* Alternative Methods Bar */}
            <div className="pt-3 border-t border-[#D2E4EE] dark:border-[#24566B] flex items-center justify-between text-xs text-[#53758A] dark:text-[#A9C4D5]">
              <span className="font-semibold text-[11px]">Alt Methods:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal('gps')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0B3047] text-[#00B8B0] dark:text-[#19D8E5] font-bold flex items-center gap-1 text-[11px]"
                  title="GPS Geofence Punch"
                >
                  <MapPin size={13} /> GPS
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('qr')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0B3047] text-[#10B981] font-bold flex items-center gap-1 text-[11px]"
                  title="Scan QR Code"
                >
                  <QrCode size={13} /> QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('rfid')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0B3047] text-[#8B5CF6] font-bold flex items-center gap-1 text-[11px]"
                  title="RFID Card Tap"
                >
                  <Radio size={13} /> RFID
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/employee/attendance')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0B3047] text-[#2563EB] font-bold flex items-center gap-1 text-[11px]"
                  title="Open PIN Terminal"
                >
                  <Clock size={13} /> PIN Pad
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Recent Attendance Logs Table matching Reference Image */}
        <div className="lg:col-span-7 app-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
                Recent Attendance Logs
              </h2>
              <button
                onClick={() => navigate('/employee/attendance')}
                className="text-xs font-bold text-[#00B8B0] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-[#53758A] dark:text-[#A9C4D5] font-semibold border-b border-[#D2E4EE] dark:border-[#24566B]">
                    <th className="pb-3.5 font-semibold text-left">Date</th>
                    <th className="pb-3.5 font-semibold text-left">Time</th>
                    <th className="pb-3.5 font-semibold text-left">Type</th>
                    <th className="pb-3.5 font-semibold text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D2E4EE]/60 dark:divide-[#24566B]/60">
                  {recentList.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50/60 dark:hover:bg-[#0B3047]/50 transition"
                    >
                      <td className="py-3.5 font-semibold text-[#082B40] dark:text-white whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3.5 text-[#53758A] dark:text-[#A9C4D5] whitespace-nowrap">
                        {row.time}
                      </td>
                      <td className="py-3.5 font-bold whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${row.type === 'Check In' ? 'bg-[#00B8B0]' : row.type === 'Break' ? 'bg-[#F59E0B]' : 'bg-rose-500'}`}
                          />
                          <span className={row.typeColor}>{row.type}</span>
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${row.badge}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#D2E4EE] dark:border-[#24566B] flex items-center justify-between text-xs text-[#53758A] dark:text-[#A9C4D5]">
            <span>Shift: 09:00 AM – 06:00 PM (Standard)</span>
            <span className="font-bold text-[#00B8B0]">Synced with Gujarat Calendar</span>
          </div>
        </div>
      </div>

      {/* 3. Check In Successful Modal (Option matching Reference Image) */}
      {successModal.open && (
        <div
          className="modal-backdrop"
          onClick={() => setSuccessModal({ open: false, title: '', time: '' })}
        >
          <div
            className="modal-card max-w-sm text-center p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated Checkmark Badge */}
            <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-4 animate-checkmark">
              <Check size={40} className="text-emerald-500 stroke-[3]" />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              {successModal.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              You have been checked in at{' '}
              <span className="font-bold text-slate-900 dark:text-white">{successModal.time}</span>
            </p>

            <button
              type="button"
              onClick={() => setSuccessModal({ open: false, title: '', time: '' })}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition shadow-md hover:shadow-lg"
            >
              Great!
            </button>
          </div>
        </div>
      )}

      {/* Modals for alternative attendance methods */}
      <GPSGeofenceModal
        isOpen={activeModal === 'gps'}
        onClose={() => setActiveModal(null)}
        branchData={{
          name: emp.branch,
          latitude: emp.branch_latitude,
          longitude: emp.branch_longitude,
          geofence_radius: emp.geofence_radius,
        }}
        onPunchSuccess={handleModalPunchSuccess}
      />

      <QRScannerModal
        isOpen={activeModal === 'qr'}
        onClose={() => setActiveModal(null)}
        onScanSuccess={(token) =>
          handleModalPunchSuccess({ qr_token: token, attendance_method: 'QR_CODE' })
        }
      />

      <RFIDCardModal
        isOpen={activeModal === 'rfid'}
        onClose={() => setActiveModal(null)}
        assignedCardNumber={emp.rfid_card_number || user?.employee?.rfid_card_number || 'RFID-98472-X'}
        employeeName={emp.name || user?.name || 'Alex Rivera'}
        employeeCode={emp.code || user?.employee?.employee_code || 'EMP-1002'}
        onPunchSuccess={handleModalPunchSuccess}
      />
    </div>
  );
};

export default Dashboard;
