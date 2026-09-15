import React, { useState } from 'react';
import { Bell, Send } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Pending Leave Approvals',
      message: 'You have 2 pending leave applications awaiting review from Marketing & Engineering teams.',
      type: 'LEAVE',
      time: '10 mins ago',
      read: false
    },
    {
      id: 2,
      title: 'AI Attendance Anomaly Detected',
      message: 'Sales department experienced an unusual 18% increase in late arrivals today.',
      type: 'AI',
      time: '1 hour ago',
      read: false
    },
    {
      id: 3,
      title: 'Scheduler Daily Summary',
      message: 'Automated 10:00 AM cut-off absent rule marked 4 unpunched staff members.',
      type: 'SYSTEM',
      time: 'Today 10:00 AM',
      read: true
    },
    {
      id: 4,
      title: 'Monthly Payroll Ready',
      message: 'May 2026 salary computation completed with overtime and deductions calculated.',
      type: 'PAYROLL',
      time: 'Yesterday',
      read: true
    }
  ]);

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;
    const newNotif = {
      id: Date.now(),
      title: broadcastTitle,
      message: broadcastMsg,
      type: 'BROADCAST',
      time: 'Just now',
      read: false
    };
    setNotifications([newNotif, ...notifications]);
    setBroadcastTitle('');
    setBroadcastMsg('');
    alert('Broadcast notification sent to all employees successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Notifications & System Alerts
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Send company-wide attendance notices, inspect automated system alerts, and review pending approval queues.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications Feed */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Notification Feed</h3>
            <button
              onClick={() => setNotifications(notifications.map((n) => ({ ...n, read: true })))}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Mark all as read
            </button>
          </div>

          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-xl border flex items-start gap-3 transition-colors ${
                  n.read
                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                    : 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    n.type === 'AI'
                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400'
                      : n.type === 'LEAVE'
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  <Bell size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {n.title}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compose Broadcast */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Broadcast Announcement
            </h3>
            <form onSubmit={handleBroadcast} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Announcement Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Office Holiday Notice / Punch Reminder"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Notification Message
                </label>
                <textarea
                  rows={4}
                  placeholder="Type notice message here for immediate delivery to all staff..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  required
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Send size={15} />
                <span>Send Broadcast Notice</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
