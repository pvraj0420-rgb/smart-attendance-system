import React, { useState, useEffect } from 'react';
import { Bell, Send, CheckCircle2, Megaphone } from 'lucide-react';
import { getNotifications, createAnnouncement, getAnnouncements } from '../../services/admin/adminService';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchNotifs = async () => {
    try {
      const [nRes, aRes] = await Promise.all([getNotifications(), getAnnouncements()]);
      const notifsList = nRes?.data || [];
      const annList = aRes?.data || [];

      const combined = [
        ...notifsList.map(n => ({
          id: `notif-${n.id}`,
          title: n.title,
          message: n.message,
          type: n.type || 'SYSTEM',
          time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          read: n.is_read
        })),
        ...annList.map(a => ({
          id: `ann-${a.id}`,
          title: a.title,
          message: a.message,
          type: 'BROADCAST',
          time: a.created_at ? new Date(a.created_at).toLocaleDateString() : 'Active',
          read: false
        }))
      ];

      setNotifications(combined);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;
    setLoading(true);
    try {
      await createAnnouncement({
        title: broadcastTitle.trim(),
        message: broadcastMsg.trim(),
        audience: 'ALL'
      });
      setBroadcastTitle('');
      setBroadcastMsg('');
      setFeedback('Broadcast notice published and delivered to all employees!');
      setTimeout(() => setFeedback(null), 4000);
      fetchNotifs();
    } catch (err) {
      console.error('Broadcast failed:', err);
      alert('Failed to send broadcast notice');
    } finally {
      setLoading(false);
    }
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

      {feedback && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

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
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No active notifications or announcements.
              </div>
            ) : (
              notifications.map((n) => (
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
                      n.type === 'BROADCAST'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                        : n.type === 'LEAVE'
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {n.type === 'BROADCAST' ? <Megaphone size={18} /> : <Bell size={18} />}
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
              ))
            )}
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
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send size={15} />
                <span>{loading ? 'Publishing...' : 'Send Broadcast Notice'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
