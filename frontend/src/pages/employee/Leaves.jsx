import React, { useState, useEffect } from 'react';
import {
  Plus,
  X,
  Calendar as CalendarIcon,
  Sparkles,
  Info,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getMyLeaves, applyLeave, getHolidays } from '../../services/employee/employeeService';

const Leaves = () => {
  const [data, setData] = useState({ leaves: [], balances: {} });
  const [holidays, setHolidays] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [formData, setFormData] = useState({
    leave_type_id: '1',
    start_date: '',
    end_date: '',
    total_days: 1,
    reason: ''
  });
  const [detectedHolidaysInSelection, setDetectedHolidaysInSelection] = useState([]);

  const fetchData = async () => {
    try {
      const year = calendarDate.getFullYear();
      const [leavesRes, holidaysRes] = await Promise.all([
        getMyLeaves(),
        getHolidays(year)
      ]);
      if (leavesRes?.data?.leaves || leavesRes?.data) {
        setData(leavesRes.data?.leaves ? leavesRes.data : { leaves: leavesRes.data || [], balances: {} });
      }
      if (holidaysRes?.data?.data) {
        setHolidays(holidaysRes.data.data);
      } else if (Array.isArray(holidaysRes?.data)) {
        setHolidays(holidaysRes.data);
      }
    } catch (err) {
      console.error('Error fetching leaves/holidays:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [calendarDate.getFullYear()]);

  // Auto-calculate total days and detect overlapping holidays
  useEffect(() => {
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      if (end >= start) {
        let count = 0;
        const matchedHolidays = [];
        let cur = new Date(start);

        while (cur <= end) {
          const dateStr = cur.toISOString().split('T')[0];
          const isSunday = cur.getDay() === 0;
          const isSaturday = cur.getDay() === 6;
          const holidayMatch = holidays.find((h) => (h.holiday_date || h.date) === dateStr);

          if (holidayMatch) {
            matchedHolidays.push(holidayMatch);
          } else if (!isSunday && !isSaturday) {
            count++;
          }
          cur.setDate(cur.getDate() + 1);
        }

        setDetectedHolidaysInSelection(matchedHolidays);
        setFormData((prev) => ({ ...prev, total_days: Math.max(1, count) }));
      }
    } else {
      setDetectedHolidaysInSelection([]);
    }
  }, [formData.start_date, formData.end_date, holidays]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await applyLeave(formData);
      alert('Leave application submitted to HR manager for review!');
      setModalOpen(false);
      setFormData({ leave_type_id: '', start_date: '', end_date: '', total_days: 1, reason: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit leave');
    }
  };

  const balances = data?.balances || {
    casual: { remaining: 0, total: 0 },
    sick: { remaining: 0, total: 0 },
    earned: { remaining: 0, total: 0 },
    unpaid: { remaining: 0, total: 0 }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      case 'Rejected':
        return 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  // Calendar rendering helpers
  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => setCalendarDate(new Date(currentYear, currentMonth - 1, 1));
  const nextMonth = () => setCalendarDate(new Date(currentYear, currentMonth + 1, 1));

  // Upcoming holidays list
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingHolidays = holidays
    .filter((h) => (h.holiday_date || h.date) >= todayStr)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            My Leaves & Live Holiday Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Statutory holidays are automatically synchronized. View balances and apply for time-off without manual holiday entry.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      {/* Leave Balance Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Casual Leave (CL)</div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
            {balances.casual?.remaining} / {balances.casual?.total} Left
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Sick Leave (SL)</div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {balances.sick?.remaining} / {balances.sick?.total} Left
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Earned Leave (EL)</div>
          <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">
            {balances.earned?.remaining} / {balances.earned?.total} Left
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Unpaid Leave (UL)</div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
            {balances.unpaid?.remaining} / {balances.unpaid?.total} Left
          </div>
        </div>
      </div>

      {/* Grid: Interactive Leave & Live Holiday Calendar + Upcoming Holidays */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Calendar with Automatic Live Holiday Tags */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon size={18} className="text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {monthNames[currentMonth]} {currentYear}
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-400 dark:text-slate-500 mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1.5 text-xs">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-16 rounded-xl bg-slate-50/40 dark:bg-slate-950/20" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isToday = dateKey === todayStr;

              // Check if day is an automatic statutory or company holiday
              const holiday = holidays.find((h) => (h.holiday_date || h.date) === dateKey);

              // Check if employee has a leave on this day
              const leaveOnDay = data?.leaves?.find(
                (l) => l.start_date <= dateKey && l.end_date >= dateKey && l.status !== 'Rejected' && l.status !== 'Cancelled'
              );

              return (
                <div
                  key={`day-${day}`}
                  className={`h-16 p-1.5 rounded-xl border flex flex-col justify-between transition relative overflow-hidden ${
                    holiday
                      ? 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/60'
                      : leaveOnDay
                      ? leaveOnDay.status === 'Approved'
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60'
                      : isToday
                      ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700'
                      : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {day}
                    </span>
                    {holiday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" title={holiday.name} />
                    )}
                  </div>

                  {holiday && (
                    <div className="truncate text-[9px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-900/50 px-1 py-0.5 rounded">
                      🎉 {holiday.name}
                    </div>
                  )}

                  {leaveOnDay && !holiday && (
                    <div
                      className={`truncate text-[9px] font-bold px-1 py-0.5 rounded ${
                        leaveOnDay.status === 'Approved'
                          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50'
                          : 'text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/50'
                      }`}
                    >
                      {leaveOnDay.status === 'Approved' ? '✅ Leave' : '⏳ Pending'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-purple-500" /> Live Public/National Holiday (Auto)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Approved Leave
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Pending Leave Request
            </span>
          </div>
        </div>

        {/* Upcoming Official Holidays Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-purple-600 dark:text-purple-400" />
              Upcoming Live Holidays
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              Auto Sync
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingHolidays.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No upcoming holidays scheduled this year.</p>
            ) : (
              upcomingHolidays.map((h, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{h.name}</div>
                    <div className="text-[11px] text-purple-600 dark:text-purple-400 mt-0.5">
                      {h.day_name ? `${h.day_name}, ` : ''}{h.holiday_date || h.date}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300">
                    {h.type || 'Public'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Leave Application History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Leave Application History</h2>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Leave Type</th>
              <th className="pb-3.5 font-semibold text-center">From Date</th>
              <th className="pb-3.5 font-semibold text-center">To Date</th>
              <th className="pb-3.5 font-semibold text-center">Deducted Days</th>
              <th className="pb-3.5 font-semibold text-left">Reason</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {(!data?.leaves || data.leaves.length === 0) ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                  No leave application history records found.
                </td>
              </tr>
            ) : (
              data.leaves.map((lv) => (
                <tr key={lv.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white">{lv.leaveType?.name || 'Leave'}</td>
                  <td className="py-3.5 align-middle text-center text-slate-600 dark:text-slate-400 whitespace-nowrap">{lv.start_date}</td>
                  <td className="py-3.5 align-middle text-center text-slate-600 dark:text-slate-400 whitespace-nowrap">{lv.end_date}</td>
                  <td className="py-3.5 align-middle text-center font-bold text-slate-900 dark:text-white">{lv.total_days} day(s)</td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400 max-w-[240px] truncate">{lv.reason}</td>
                  <td className="py-3.5 align-middle text-center">
                    <span className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(lv.status)}`}>
                      {lv.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Apply for Leave with Live Holiday Overlap Detector */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Apply for Leave</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Leave Category
                </label>
                <select
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={formData.leave_type_id}
                  onChange={(e) => setFormData({ ...formData, leave_type_id: e.target.value })}
                >
                  <option value="1">Casual Leave (CL)</option>
                  <option value="2">Sick Leave (SL)</option>
                  <option value="3">Earned Leave (EL)</option>
                  <option value="4">Unpaid Leave (UL)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>

              {/* Automatic Holiday Notification Banner */}
              {detectedHolidaysInSelection.length > 0 && (
                <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-300 flex items-start gap-2">
                  <Info size={16} className="text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Automatic Holiday Detection:</span>
                    <ul className="list-disc list-inside mt-1 space-y-0.5">
                      {detectedHolidaysInSelection.map((h, i) => (
                        <li key={i}>
                          {h.holiday_date || h.date} : <strong>{h.name}</strong> (Public Holiday)
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1 text-[10px] text-purple-600 dark:text-purple-400">
                      These holiday dates will not be deducted from your leave quota.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Total Deductible Days
                </label>
                <input
                  type="number"
                  min="1"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white font-bold"
                  value={formData.total_days}
                  onChange={(e) => setFormData({ ...formData, total_days: parseInt(e.target.value) || 1 })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Leave
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide reason for manager review..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
