import React, { useState, useEffect, useContext } from 'react';
import {
  Bell,
  Send,
  CheckCircle2,
  AlertCircle,
  Megaphone,
  User,
  Clock,
  Filter,
  Search,
  Check,
  Calendar,
  AlertTriangle,
  X,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import {
  getNotifications,
  createNotification,
  validateEmployeeCode,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../services/admin/adminService';

const Notifications = () => {
  const { user, isSuperAdmin } = useContext(AuthContext);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState('ALL'); // ALL, UNREAD, ANNOUNCEMENT, HOLIDAY, URGENT, TARGETED
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [selectedNotif, setSelectedNotif] = useState(null);

  // Compose State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetType, setTargetType] = useState('ALL_EMPLOYEES'); // ALL_EMPLOYEES, ALL_HR, SPECIFIC_EMPLOYEE
  const [employeeCode, setEmployeeCode] = useState('');
  const [verifiedEmployee, setVerifiedEmployee] = useState(null);
  const [verifyingEmp, setVerifyingEmp] = useState(false);
  const [empError, setEmpError] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState('NORMAL');
  const [sending, setSending] = useState(false);

  // Fetch full notification history
  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await getNotifications();
      const list = res?.data || res || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to fetch notification history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Real-time debounce validation for Employee ID
  useEffect(() => {
    if (targetType !== 'SPECIFIC_EMPLOYEE' || !employeeCode.trim()) {
      setVerifiedEmployee(null);
      setEmpError('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setVerifyingEmp(true);
        setEmpError('');
        const res = await validateEmployeeCode(employeeCode.trim());
        if (res?.data) {
          setVerifiedEmployee(res.data);
          setEmpError('');
        }
      } catch (err) {
        setVerifiedEmployee(null);
        setEmpError(err.response?.data?.message || 'Employee not found');
      } finally {
        setVerifyingEmp(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [employeeCode, targetType]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    if (targetType === 'SPECIFIC_EMPLOYEE' && (!employeeCode.trim() || !verifiedEmployee)) {
      setEmpError('Please enter a valid, verified Employee ID before sending.');
      return;
    }

    try {
      setSending(true);
      await createNotification({
        title: title.trim(),
        message: message.trim(),
        target_type: targetType,
        employee_code: targetType === 'SPECIFIC_EMPLOYEE' ? employeeCode.trim() : null,
        category,
        priority,
      });

      setTitle('');
      setMessage('');
      setEmployeeCode('');
      setVerifiedEmployee(null);
      setCategory('GENERAL');
      setPriority('NORMAL');
      setFeedback('Notification published and delivered successfully!');
      setTimeout(() => setFeedback(null), 4000);
      fetchHistory();
    } catch (err) {
      console.error('Send notification failed:', err);
      alert(err.response?.data?.message || 'Failed to dispatch notification');
    } finally {
      setSending(false);
    }
  };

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

  // Filter and search logic
  const filteredNotifications = notifications.filter((n) => {
    if (filterTab === 'UNREAD' && n.is_read) return false;
    if (filterTab === 'ANNOUNCEMENT' && n.category !== 'ANNOUNCEMENT') return false;
    if (filterTab === 'HOLIDAY' && n.category !== 'HOLIDAY' && n.type !== 'HOLIDAY') return false;
    if (filterTab === 'URGENT' && n.priority !== 'URGENT' && n.category !== 'URGENT') return false;
    if (filterTab === 'TARGETED' && n.target_type !== 'SPECIFIC_EMPLOYEE') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (n.title || '').toLowerCase().includes(q);
      const matchMsg = (n.message || '').toLowerCase().includes(q);
      const matchSender = (n.sender_name || '').toLowerCase().includes(q);
      const matchRecip =
        (n.recipient_name || '').toLowerCase().includes(q) ||
        (n.recipient_employee_code || '').toLowerCase().includes(q);
      return matchTitle || matchMsg || matchSender || matchRecip;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Role-Based Notifications & Announcements
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Send targeted notices to all staff, HR officers, or specific employees by ID. All
          dispatches are persisted and track read status.
        </p>
      </div>

      {feedback && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Compose Targeted Notification Form */}
        <div className="lg:col-span-5 app-card p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-[#24566B]">
            <div className="w-8 h-8 rounded-xl bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center font-bold">
              <Send size={15} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Compose Notification
              </h3>
              <p className="text-[11px] text-slate-400">
                Sender:{' '}
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {user?.name || 'Administrator'}
                </span>{' '}
                ({user?.role === 'admin' ? 'Admin' : 'HR'})
              </p>
            </div>
          </div>

          <form onSubmit={handleSend} className="space-y-4">
            {/* Recipient Target Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Recipient Group
              </label>
              <select
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value);
                  setVerifiedEmployee(null);
                  setEmpError('');
                }}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white font-medium"
              >
                <option value="ALL_EMPLOYEES">👥 All Active Employees</option>
                {isSuperAdmin && <option value="ALL_HR">👔 All HR Personnel (Admin Only)</option>}
                <option value="SPECIFIC_EMPLOYEE">🎯 Specific Employee (by Employee ID)</option>
              </select>
            </div>

            {/* Employee ID Input & Live Verification Card */}
            {targetType === 'SPECIFIC_EMPLOYEE' && (
              <div className="p-3 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Target Employee ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. EMP-1002"
                    value={employeeCode}
                    onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white uppercase font-bold"
                    required={targetType === 'SPECIFIC_EMPLOYEE'}
                  />
                  {verifyingEmp && (
                    <span className="absolute right-3 top-2 text-[10px] text-[#00B8B0] font-semibold animate-pulse">
                      Verifying...
                    </span>
                  )}
                </div>

                {verifiedEmployee && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5">
                    <ShieldCheck
                      size={18}
                      className="text-emerald-600 dark:text-emerald-400 shrink-0"
                    />
                    <div className="text-[11px] leading-tight">
                      <div className="font-bold text-emerald-800 dark:text-emerald-300">
                        {verifiedEmployee.full_name} ({verifiedEmployee.employee_code})
                      </div>
                      <div className="text-emerald-600 dark:text-emerald-400 text-[10px]">
                        Dept: {verifiedEmployee.department} • {verifiedEmployee.email}
                      </div>
                    </div>
                  </div>
                )}

                {empError && (
                  <div className="text-[11px] text-rose-500 font-semibold flex items-center gap-1">
                    <AlertCircle size={13} />
                    <span>{empError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Category & Priority in 2 Columns */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                >
                  <option value="GENERAL">General Notice</option>
                  <option value="ANNOUNCEMENT">Announcement</option>
                  <option value="ATTENDANCE">Attendance Alert</option>
                  <option value="HOLIDAY">Holiday Notice</option>
                  <option value="URGENT">Urgent Action</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                >
                  <option value="LOW">Low</option>
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>

            {/* Notification Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Notification Title
              </label>
              <input
                type="text"
                placeholder="e.g. Mandatory Townhall or Address Verification Notice"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                required
              />
            </div>

            {/* Notification Message */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Message Body
              </label>
              <textarea
                rows={4}
                placeholder="Enter complete message body. Recipients will receive this directly in their portal..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={sending || (targetType === 'SPECIFIC_EMPLOYEE' && !verifiedEmployee)}
              className="w-full py-2.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Send size={14} />
              <span>{sending ? 'Dispatching Notice...' : 'Send Notification'}</span>
            </button>
          </form>
        </div>

        {/* Right: Full Notification History & Filter Tabs */}
        <div className="lg:col-span-7 app-card p-5 shadow-sm flex flex-col">
          {/* Header & Mark All Read */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#24566B]">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Notification History & Records
              </h3>
              <p className="text-[11px] text-slate-400">
                Sorted newest first • Independent read tracking per recipient
              </p>
            </div>
            <button
              onClick={handleMarkAllRead}
              className="text-xs font-bold text-[#00B8B0] hover:underline flex items-center gap-1"
            >
              <Check size={14} />
              <span>Mark all as read</span>
            </button>
          </div>

          {/* Filter Tabs & Search Bar */}
          <div className="py-3 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'UNREAD', label: 'Unread' },
                { id: 'ANNOUNCEMENT', label: 'Announcements' },
                { id: 'HOLIDAY', label: 'Holidays' },
                { id: 'URGENT', label: 'Urgent' },
                { id: 'TARGETED', label: 'Targeted' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition shrink-0 ${
                    filterTab === tab.id
                      ? 'bg-[#00B8B0] text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#0B3047] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#082B40]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-48">
              <Search size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search notices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#00B8B0]/40"
              />
            </div>
          </div>

          {/* Notifications Feed */}
          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[580px] pr-1">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Loading notifications...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No notifications matching current filters.
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => setSelectedNotif(n)}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 transition cursor-pointer hover:shadow-xs ${
                    n.is_read
                      ? 'bg-white dark:bg-slate-900/60 border-slate-100 dark:border-slate-800/80'
                      : 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60'
                  }`}
                >
                  {/* Category Icon */}
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      n.category === 'HOLIDAY' || n.type === 'HOLIDAY'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                        : n.category === 'URGENT' || n.priority === 'URGENT'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                          : n.category === 'ANNOUNCEMENT'
                            ? 'bg-[#19D8E5]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#19D8E5]/30'
                            : 'bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#00B8B0]/30'
                    }`}
                  >
                    {n.category === 'HOLIDAY' ? (
                      <Calendar size={18} />
                    ) : n.category === 'URGENT' ? (
                      <AlertTriangle size={18} />
                    ) : n.category === 'ANNOUNCEMENT' ? (
                      <Megaphone size={18} />
                    ) : (
                      <Bell size={18} />
                    )}
                  </div>

                  {/* Notification Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 truncate">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {n.title}
                        </h4>
                        {!n.is_read && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-cyan-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                        {n.created_at
                          ? new Date(n.created_at).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Recent'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px]">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        Sender: {n.sender_name || 'System'} ({n.sender_role || 'ADMIN'})
                      </span>
                      <span>•</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Target:{' '}
                        {n.recipient_name
                          ? `${n.recipient_name} (${n.recipient_employee_code})`
                          : n.target_type === 'ALL_HR'
                            ? 'All HR'
                            : 'All Staff'}
                      </span>
                      {n.priority === 'URGENT' && (
                        <span className="bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 px-1.5 py-0.2 rounded font-bold">
                          Urgent
                        </span>
                      )}
                      {!n.is_read && (
                        <button
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          className="ml-auto text-blue-600 dark:text-blue-400 hover:underline font-bold"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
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
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedNotif.message}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 block font-semibold">Sender</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedNotif.sender_name || 'System'}
                  </span>
                  <div className="text-[10px] text-slate-400">
                    {selectedNotif.sender_role || 'ADMIN'}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 block font-semibold">Recipient</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedNotif.recipient_name ||
                      (selectedNotif.target_type === 'ALL_HR'
                        ? 'All HR Personnel'
                        : 'All Employees')}
                  </span>
                  {selectedNotif.recipient_employee_code && (
                    <div className="text-[10px] text-slate-400">
                      ID: {selectedNotif.recipient_employee_code}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedNotif(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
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

export default Notifications;
