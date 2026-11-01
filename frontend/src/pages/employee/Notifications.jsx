import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Megaphone,
  User,
  Clock,
  Search,
  Check,
  X,
  Download,
} from 'lucide-react';
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../services/employee/employeeService';

const EmployeeNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState('ALL'); // ALL, UNREAD, ANNOUNCEMENT, HOLIDAY, URGENT
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotif, setSelectedNotif] = useState(null);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await getMyNotifications();
      const list = res?.data || res || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load employee notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      if (selectedNotif && selectedNotif.id === id) {
        setSelectedNotif({ ...selectedNotif, is_read: true });
      }
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filterTab === 'UNREAD' && n.is_read) return false;
    if (filterTab === 'ANNOUNCEMENT' && n.category !== 'ANNOUNCEMENT') return false;
    if (filterTab === 'HOLIDAY' && n.category !== 'HOLIDAY' && n.type !== 'HOLIDAY') return false;
    if (filterTab === 'URGENT' && n.priority !== 'URGENT' && n.category !== 'URGENT') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (n.title || '').toLowerCase().includes(q);
      const matchMsg = (n.message || '').toLowerCase().includes(q);
      const matchSender = (n.sender_name || '').toLowerCase().includes(q);
      return matchTitle || matchMsg || matchSender;
    }
    return true;
  });

  const exportMyNotificationsCSV = () => {
    if (notifications.length === 0) {
      alert('No notifications to export');
      return;
    }
    const headers = ['Date', 'Title', 'Message', 'Sender', 'Category', 'Priority', 'Status'];
    const rows = notifications.map((n) => [
      `"${n.created_at ? new Date(n.created_at).toLocaleString() : ''}"`,
      `"${(n.title || '').replace(/"/g, '""')}"`,
      `"${(n.message || '').replace(/"/g, '""')}"`,
      `"${n.sender_name || 'Management'}"`,
      `"${n.category || 'GENERAL'}"`,
      `"${n.priority || 'NORMAL'}"`,
      `"${n.is_read ? 'Read' : 'Unread'}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `My_Notifications_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            My Notifications & Notices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            View company announcements, holiday alerts, and personal attendance messages sent to
            your account.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={exportMyNotificationsCSV}
            className="px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
          >
            <Download size={14} className="text-emerald-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleMarkAllRead}
            className="px-3 py-2 bg-[#00B8B0]/10 border border-[#00B8B0]/30 text-[#00B8B0] rounded-xl text-xs font-bold hover:bg-[#00B8B0]/20 transition flex items-center justify-center gap-1.5"
          >
            <Check size={14} />
            <span>Mark all as read</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Notices' },
            { id: 'UNREAD', label: 'Unread' },
            { id: 'ANNOUNCEMENT', label: 'Announcements' },
            { id: 'HOLIDAY', label: 'Holidays' },
            { id: 'URGENT', label: 'Urgent' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${filterTab === tab.id
                ? 'bg-[#00B8B0] text-white shadow-xs'
                : 'app-card text-slate-600 dark:text-slate-400 hover:text-[#00B8B0]'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search your notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30"
          />
        </div>
      </div>

      {/* Notification List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">
            Loading your notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-16 text-center app-card p-8">
            <div className="w-12 h-12 rounded-full bg-[#00B8B0]/10 text-[#00B8B0] mx-auto flex items-center justify-center mb-3">
              <Bell size={22} />
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              No notifications found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              You are completely caught up with all company updates.
            </p>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => setSelectedNotif(n)}
              className={`p-4 rounded-2xl border flex items-start gap-3.5 transition cursor-pointer hover:shadow-xs ${n.is_read ? 'app-card' : 'bg-[#00B8B0]/10 border-[#00B8B0]/40 shadow-xs'
                }`}
            >
              {/* Category Icon */}
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${n.category === 'HOLIDAY' || n.type === 'HOLIDAY'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  : n.category === 'URGENT' || n.priority === 'URGENT'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                    : n.category === 'ANNOUNCEMENT'
                      ? 'bg-[#19D8E5]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#19D8E5]/30'
                      : 'bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#00B8B0]/30'
                  }`}
              >
                {n.category === 'HOLIDAY' ? (
                  <Calendar size={20} />
                ) : n.category === 'URGENT' ? (
                  <AlertTriangle size={20} />
                ) : n.category === 'ANNOUNCEMENT' ? (
                  <Megaphone size={20} />
                ) : (
                  <Bell size={20} />
                )}
              </div>

              {/* Message Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {n.title}
                    </h3>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-cyan-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                    {n.created_at
                      ? new Date(n.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                      : 'Recent'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                  {n.message}
                </p>

                {/* Footer tags */}
                <div className="flex flex-wrap items-center gap-2.5 mt-2.5 text-[10px]">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    From: {n.sender_name || 'HR Management'} ({n.sender_role || 'ADMIN'})
                  </span>
                  <span>•</span>
                  <span className="text-slate-400">
                    {n.created_at
                      ? new Date(n.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                      : ''}
                  </span>
                  {n.priority === 'URGENT' && (
                    <span className="bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded font-bold">
                      Urgent
                    </span>
                  )}
                  {!n.is_read && (
                    <button
                      onClick={(e) => handleMarkAsRead(n.id, e)}
                      className="ml-auto text-blue-600 dark:text-blue-400 hover:underline font-bold"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 z-50 bg-[#061B2C]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-card rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {selectedNotif.title}
              </h3>
              <button
                onClick={() => setSelectedNotif(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#082B40] border border-slate-100 dark:border-[#24566B] text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedNotif.message}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#082B40]">
                  <span className="text-[10px] text-slate-400 block font-semibold">Sender</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedNotif.sender_name || 'HR Management'}
                  </span>
                  <div className="text-[10px] text-slate-400">
                    {selectedNotif.sender_role || 'ADMIN'}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#082B40]">
                  <span className="text-[10px] text-slate-400 block font-semibold">
                    Received At
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedNotif.created_at
                      ? new Date(selectedNotif.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                      : 'Today'}
                  </span>
                  <div className="text-[10px] text-slate-400">
                    {selectedNotif.created_at
                      ? new Date(selectedNotif.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                      : ''}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#24566B] flex justify-end">
              <button
                onClick={() => setSelectedNotif(null)}
                className="px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeNotifications;
