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
  Trash2,
  Download,
  Eye,
  UserCheck,
  UserX,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import {
  getNotifications,
  createNotification,
  validateEmployeeCode,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  getRecipientSummary,
  getNotificationRecipients,
} from '../../services/admin/adminService';

const Notifications = () => {
  const { user, isSuperAdmin } = useContext(AuthContext);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState('ALL'); // ALL, UNREAD, ANNOUNCEMENT, HOLIDAY, URGENT, TARGETED
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Compose State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetType, setTargetType] = useState('ALL_EMPLOYEES'); // ALL_EMPLOYEES, ACTIVE_EMPLOYEES, INACTIVE_EMPLOYEES, ALL_HR, SPECIFIC_EMPLOYEE
  const [employeeCode, setEmployeeCode] = useState('');
  const [verifiedEmployee, setVerifiedEmployee] = useState(null);
  const [verifyingEmp, setVerifyingEmp] = useState(false);
  const [empError, setEmpError] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState('NORMAL');
  const [sending, setSending] = useState(false);

  // Recipient Summary State (for Compose box helper)
  const [recipientSummary, setRecipientSummary] = useState(null);

  // Modal State for Recipient Inspection
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [recipientsData, setRecipientsData] = useState(null);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [recipientFilterTab, setRecipientFilterTab] = useState('ALL'); // ALL, ACTIVE, INACTIVE, READ, UNREAD
  const [recipientSearch, setRecipientSearch] = useState('');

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

  // Fetch breakdown of active & inactive recipients
  const fetchRecipientSummary = async () => {
    try {
      const res = await getRecipientSummary();
      if (res?.data) {
        setRecipientSummary(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch recipient summary:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
    fetchRecipientSummary();
  }, []);

  // Real-time debounce validation for Employee ID (Active or Inactive)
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
      setFeedback('Notification published and delivered to recipients (active & inactive) successfully!');
      setTimeout(() => setFeedback(null), 4000);
      fetchHistory();
      fetchRecipientSummary();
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

  const handleDeleteNotification = async (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this notification record and clean up all delivered recipient copies?')) {
      try {
        await deleteNotification(id);
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (selectedNotif && selectedNotif.id === id) {
          setSelectedNotif(null);
          setRecipientsData(null);
        }
        setFeedback('Notification and all delivered recipient copies deleted successfully');
        setTimeout(() => setFeedback(null), 3000);
      } catch (err) {
        console.error('Delete notification failed:', err);
        alert(err.response?.data?.message || 'Failed to delete notification');
      }
    }
  };

  const openNotificationModal = async (notif) => {
    setSelectedNotif(notif);
    setRecipientFilterTab('ALL');
    setRecipientSearch('');
    try {
      setLoadingRecipients(true);
      const res = await getNotificationRecipients(notif.id);
      if (res?.data) {
        setRecipientsData(res.data);
      }
    } catch (err) {
      console.error('Failed to load recipient details:', err);
    } finally {
      setLoadingRecipients(false);
    }
  };

  const closeModal = () => {
    setSelectedNotif(null);
    setRecipientsData(null);
  };

  const exportNotificationsCSV = () => {
    if (notifications.length === 0) {
      alert('No notifications to export');
      return;
    }
    const headers = [
      'Date',
      'Title',
      'Message',
      'Sender',
      'Target Group',
      'Recipient Info',
      'Total Delivered',
      'Active Delivered',
      'Inactive Delivered',
      'Read Count',
      'Priority',
      'Category',
    ];
    const rows = notifications.map((n) => [
      `"${n.created_at ? new Date(n.created_at).toLocaleString() : ''}"`,
      `"${(n.title || '').replace(/"/g, '""')}"`,
      `"${(n.message || '').replace(/"/g, '""')}"`,
      `"${n.sender_name || 'System'}"`,
      `"${n.target_type || 'ALL_EMPLOYEES'}"`,
      `"${n.recipient_name || 'All Staff'}"`,
      n.delivery_stats?.total || 1,
      n.delivery_stats?.active_count || 0,
      n.delivery_stats?.inactive_count || 0,
      n.delivery_stats?.read_count || (n.is_read ? 1 : 0),
      `"${n.priority || 'NORMAL'}"`,
      `"${n.category || 'GENERAL'}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Notifications_History_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setFeedback('Downloaded Notifications_History.csv');
    setTimeout(() => setFeedback(null), 3000);
  };

  // Filter and search logic for notification list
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

  // Filter recipients inside the detail modal
  const filteredRecipients = (recipientsData?.recipients || []).filter((r) => {
    if (recipientFilterTab === 'ACTIVE' && r.status !== 'ACTIVE') return false;
    if (recipientFilterTab === 'INACTIVE' && r.status === 'ACTIVE') return false;
    if (recipientFilterTab === 'READ' && !r.is_read) return false;
    if (recipientFilterTab === 'UNREAD' && r.is_read) return false;

    if (recipientSearch.trim()) {
      const q = recipientSearch.toLowerCase();
      const matchName = (r.name || '').toLowerCase().includes(q);
      const matchCode = (r.employee_code || '').toLowerCase().includes(q);
      const matchDept = (r.department || '').toLowerCase().includes(q);
      return matchName || matchCode || matchDept;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Role-Based Notifications & Announcements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Broadcast notices to all staff (both active and inactive), specific employees by ID, or HR staff. Track who received and read each notice.
          </p>
        </div>
        <button
          onClick={exportNotificationsCSV}
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
        >
          <Download size={16} className="text-emerald-500" />
          <span>Export Notices</span>
        </button>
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
                <option value="ALL_EMPLOYEES">👥 All Employees (Both Active & Inactive)</option>
                <option value="ACTIVE_EMPLOYEES">🟢 Active Employees Only</option>
                <option value="INACTIVE_EMPLOYEES">⚪ Inactive Employees Only</option>
                {isSuperAdmin && <option value="ALL_HR">👔 All HR Personnel (Admin Only)</option>}
                <option value="SPECIFIC_EMPLOYEE">🎯 Specific Employee (Active or Inactive by ID)</option>
              </select>

              {/* Live Target Summary Indicator */}
              {recipientSummary && targetType !== 'SPECIFIC_EMPLOYEE' && (
                <div className="mt-2 p-2.5 rounded-xl bg-slate-100 dark:bg-[#082B40]/80 border border-slate-200 dark:border-[#24566B] flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <Users size={14} className="text-[#00B8B0] shrink-0" />
                    <span>
                      {targetType === 'ALL_EMPLOYEES' && (
                        <>
                          Will deliver to all <strong>{recipientSummary.all_employees?.total || 0}</strong> employees (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            {recipientSummary.all_employees?.active || 0} Active
                          </span>
                          ,{' '}
                          <span className="text-slate-500 dark:text-slate-400 font-bold">
                            {recipientSummary.all_employees?.inactive || 0} Inactive
                          </span>
                          )
                        </>
                      )}
                      {targetType === 'ACTIVE_EMPLOYEES' && (
                        <>
                          Will deliver to{' '}
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            {recipientSummary.all_employees?.active || 0} Active
                          </span>{' '}
                          employees only
                        </>
                      )}
                      {targetType === 'INACTIVE_EMPLOYEES' && (
                        <>
                          Will deliver to{' '}
                          <span className="text-amber-600 dark:text-amber-400 font-bold">
                            {recipientSummary.all_employees?.inactive || 0} Inactive
                          </span>{' '}
                          employees only
                        </>
                      )}
                      {targetType === 'ALL_HR' && (
                        <>
                          Will deliver to{' '}
                          <span className="text-[#00B8B0] font-bold">
                            {recipientSummary.all_hr?.total || 0}
                          </span>{' '}
                          HR staff members
                        </>
                      )}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-[#061B2C] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#24566B] shrink-0">
                    {targetType === 'ALL_EMPLOYEES'
                      ? 'Active + Inactive'
                      : targetType === 'ACTIVE_EMPLOYEES'
                        ? 'Active Only'
                        : targetType === 'INACTIVE_EMPLOYEES'
                          ? 'Inactive Only'
                          : 'HR Staff'}
                  </span>
                </div>
              )}
            </div>

            {/* Employee ID Input & Live Verification Card (Active or Inactive) */}
            {targetType === 'SPECIFIC_EMPLOYEE' && (
              <div className="p-3 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Target Employee ID (Active or Inactive)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. EMP-1002 or EMP-1017"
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
                  <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck
                        size={18}
                        className="text-emerald-600 dark:text-emerald-400 shrink-0"
                      />
                      <div className="text-[11px] leading-tight truncate">
                        <div className="font-bold text-emerald-800 dark:text-emerald-300 truncate">
                          {verifiedEmployee.full_name} ({verifiedEmployee.employee_code})
                        </div>
                        <div className="text-emerald-600 dark:text-emerald-400 text-[10px] truncate">
                          Dept: {verifiedEmployee.department} • {verifiedEmployee.email}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        verifiedEmployee.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {verifiedEmployee.status === 'ACTIVE' ? '🟢 Active' : '⚪ Inactive'}
                    </span>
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
                placeholder="e.g. Mandatory Townhall or Company Notice"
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
                Sorted newest first • Independent read & recipient tracking
              </p>
            </div>
            <button
              onClick={handleMarkAllRead}
              className="text-xs font-bold text-[#00B8B0] hover:underline flex items-center gap-1 cursor-pointer"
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
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition shrink-0 cursor-pointer ${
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
                  onClick={() => openNotificationModal(n)}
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

                    {/* Metadata tags & Delivery details */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px]">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        Sender: {n.sender_name || 'System'} ({n.sender_role || 'ADMIN'})
                      </span>
                      <span>•</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Target:{' '}
                        {n.recipient_name
                          ? `${n.recipient_name} ${n.recipient_employee_code ? `(${n.recipient_employee_code})` : ''}`
                          : n.target_type === 'ALL_HR'
                            ? 'All HR'
                            : n.target_type === 'ACTIVE_EMPLOYEES'
                              ? 'Active Staff'
                              : n.target_type === 'INACTIVE_EMPLOYEES'
                                ? 'Inactive Staff'
                                : 'All Staff (Active & Inactive)'}
                      </span>

                      {n.priority === 'URGENT' && (
                        <span className="bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 px-1.5 py-0.2 rounded font-bold">
                          Urgent
                        </span>
                      )}

                      {/* Recipient breakdown pills */}
                      {n.delivery_stats && (
                        <>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#082B40] text-slate-700 dark:text-slate-300 font-semibold border border-slate-200 dark:border-[#24566B]">
                            👥 {n.delivery_stats.total} delivered ({n.delivery_stats.active_count} Active, {n.delivery_stats.inactive_count} Inactive)
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
                            ✓ {n.delivery_stats.read_count} / {n.delivery_stats.total} read
                          </span>
                        </>
                      )}

                      <div className="ml-auto flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openNotificationModal(n);
                          }}
                          className="flex items-center gap-1 text-[#00B8B0] hover:underline font-bold cursor-pointer"
                        >
                          <Eye size={12} />
                          <span>Recipients ({n.delivery_stats?.total || 1})</span>
                        </button>

                        {!n.is_read && (
                          <button
                            onClick={(e) => handleMarkAsRead(n.id, e)}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                        <button
                          onClick={(e) => handleDeleteNotification(n.id, e)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                          title="Delete notice"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recipient Details & Audit Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#00B8B0]/15 text-[#00B8B0] border border-[#00B8B0]/30">
                    {selectedNotif.category || 'NOTICE'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedNotif.title}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Sent by <span className="font-semibold text-slate-600 dark:text-slate-300">{selectedNotif.sender_name || 'System'}</span> on{' '}
                  {selectedNotif.created_at ? new Date(selectedNotif.created_at).toLocaleString() : 'N/A'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Scrollable */}
            <div className="py-4 space-y-4 overflow-y-auto flex-1 pr-1">
              {/* Message Content Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedNotif.message}
              </div>

              {/* Recipient Delivery Metric Cards (Active vs Inactive Breakdown) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-semibold text-slate-400 block">Total Recipients</span>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {recipientsData?.stats?.total ?? selectedNotif.delivery_stats?.total ?? 1}
                  </div>
                  <span className="text-[9px] text-slate-400">Employees delivered</span>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">Active Staff</span>
                  </div>
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {recipientsData?.stats?.active_count ?? selectedNotif.delivery_stats?.active_count ?? 1}
                  </div>
                  <span className="text-[9px] text-emerald-600 dark:text-emerald-400">Active employees</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">Inactive Staff</span>
                  </div>
                  <div className="text-base font-extrabold text-slate-700 dark:text-slate-200 mt-0.5">
                    {recipientsData?.stats?.inactive_count ?? selectedNotif.delivery_stats?.inactive_count ?? 0}
                  </div>
                  <span className="text-[9px] text-slate-400">Inactive employees</span>
                </div>

                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60">
                  <span className="text-[10px] font-semibold text-blue-800 dark:text-blue-300 block">Read Status</span>
                  <div className="text-base font-extrabold text-blue-700 dark:text-blue-300 mt-0.5">
                    {recipientsData?.stats?.read_count ?? selectedNotif.delivery_stats?.read_count ?? 0}
                    <span className="text-xs font-normal text-slate-400">
                      {' '}/ {recipientsData?.stats?.total ?? selectedNotif.delivery_stats?.total ?? 1}
                    </span>
                  </div>
                  <span className="text-[9px] text-blue-600 dark:text-blue-400">
                    {recipientsData?.stats?.unread_count ?? selectedNotif.delivery_stats?.unread_count ?? 0} unread
                  </span>
                </div>
              </div>

              {/* Recipient List with Search & Active/Inactive Filter Tabs */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Users size={14} className="text-[#00B8B0]" />
                    <span>Recipient Delivery Breakdown (Who Got This Notice)</span>
                  </h4>
                  <div className="relative w-full sm:w-56">
                    <Search size={12} className="absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter recipients by name, code..."
                      value={recipientSearch}
                      onChange={(e) => setRecipientSearch(e.target.value)}
                      className="w-full pl-7 pr-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#00B8B0]"
                    />
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                  {[
                    { id: 'ALL', label: `All (${recipientsData?.stats?.total || 0})` },
                    { id: 'ACTIVE', label: `🟢 Active (${recipientsData?.stats?.active_count || 0})` },
                    { id: 'INACTIVE', label: `⚪ Inactive (${recipientsData?.stats?.inactive_count || 0})` },
                    { id: 'READ', label: `✓ Read (${recipientsData?.stats?.read_count || 0})` },
                    { id: 'UNREAD', label: `⏳ Unread (${recipientsData?.stats?.unread_count || 0})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setRecipientFilterTab(tab.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold transition shrink-0 cursor-pointer ${
                        recipientFilterTab === tab.id
                          ? 'bg-[#00B8B0] text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Recipients Table / Feed */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                  {loadingRecipients ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      Loading recipient delivery details...
                    </div>
                  ) : filteredRecipients.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No recipients matching current filter.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="py-2 px-3">Employee</th>
                          <th className="py-2 px-3">Department</th>
                          <th className="py-2 px-3">Staff Status</th>
                          <th className="py-2 px-3">Delivery</th>
                          <th className="py-2 px-3 text-right">Read Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {filteredRecipients.map((recip) => (
                          <tr key={recip.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                            <td className="py-2 px-3">
                              <div className="font-bold text-slate-900 dark:text-white leading-tight">
                                {recip.name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {recip.employee_code}
                              </div>
                            </td>
                            <td className="py-2 px-3 text-slate-600 dark:text-slate-300 text-[11px]">
                              {recip.department}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  recip.status === 'ACTIVE'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                                }`}
                              >
                                {recip.status === 'ACTIVE' ? '🟢 Active' : '⚪ Inactive'}
                              </span>
                            </td>
                            <td className="py-2 px-3">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 size={12} />
                                <span>Delivered</span>
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right">
                              {recip.is_read ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  ✓ Read
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                  ⏳ Unread
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
              <button
                onClick={() => handleDeleteNotification(selectedNotif.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete Notice & All Copies</span>
              </button>
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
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
