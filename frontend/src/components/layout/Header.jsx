import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Bell,
  Grid,
  ChevronDown,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Megaphone,
  User,
  Clock,
  X,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

const Header = ({
  onToggleSidebar,
  darkMode,
  onToggleTheme,
  onOpenAppGrid,
  onOpenSearch,
  userName = 'Vraj Patel',
  userRole = 'Employee',
  userAvatar = 'https://ui-avatars.com/api/?name=Admin&background=2563eb&color=fff',
  onLogout,
}) => {
  const navigate = useNavigate();
  const { logout, user } = useContext(AuthContext);

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else if (logout) {
      logout();
      navigate('/login');
    } else {
      navigate('/login');
    }
  };

  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Poll / fetch unread count and latest notifications
  const loadNotifications = async () => {
    if (!localStorage.getItem('token')) return;
    try {
      const [countRes, listRes] = await Promise.all([
        api
          .get('/notifications/unread-count')
          .catch(() => ({ data: { data: { unread_count: 0 } } })),
        api.get('/notifications/unread').catch(() => ({ data: { data: [] } })),
      ]);

      const count = countRes?.data?.data?.unread_count ?? countRes?.data?.unread_count ?? 0;
      setUnreadCount(count);

      const items = listRes?.data?.data || listRes?.data || [];
      setRecentNotifications(items.slice(0, 8));
    } catch {
      // Suppress polling connection notices during offline or restart
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // 30s light polling
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleMarkAsRead = async (notif, e) => {
    if (e) e.stopPropagation();
    try {
      await api.put(`/notifications/${notif.id}/read`);
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setRecentNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, is_read: true } : item))
      );
      if (selectedNotif && selectedNotif.id === notif.id) {
        setSelectedNotif({ ...selectedNotif, is_read: true });
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setLoading(true);
      await api.put('/notifications/read-all');
      setUnreadCount(0);
      setRecentNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenItem = (notif) => {
    setSelectedNotif(notif);
    if (!notif.is_read) {
      handleMarkAsRead(notif);
    }
    setDropdownOpen(false);
  };

  const isHRorAdmin =
    String(userRole).toLowerCase().includes('admin') ||
    String(userRole).toLowerCase().includes('hr');

  const historyRoute = isHRorAdmin ? '/admin/notifications' : '/employee/notifications';

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 py-3 transition-colors">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Sidebar Toggle & Search Bar */}
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Menu"
            >
              <Menu size={20} />
            </button>

            <div
              onClick={onOpenSearch}
              className="relative w-full max-w-sm hidden sm:block cursor-pointer group"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-hover:text-[#00B8B0] transition">
                <Search size={15} />
              </div>
              <input
                type="text"
                readOnly
                onClick={onOpenSearch}
                placeholder="Search anything..."
                className="w-full pl-9 pr-12 py-2 text-xs bg-slate-50 dark:bg-[#082B40]/80 border border-slate-200 dark:border-[#24566B] rounded-xl group-hover:border-[#00B8B0]/60 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 cursor-pointer transition focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/20"
              />
              <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 bg-slate-200/60 dark:bg-slate-700/60 px-1.5 py-0.5 rounded border border-slate-300/60 dark:border-slate-600">
                  ⌘K
                </span>
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Light / Dark Mode Toggle Icon Button matching Reference Image */}
            <button
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-[#A9C4D5] hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-[#082B40] transition focus:outline-none"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {darkMode ? (
                <Moon size={19} className="text-[#19D8E5]" />
              ) : (
                <Sun size={19} className="text-amber-500" />
              )}
            </button>

            {/* Notifications Bell with Interactive Popup Preview Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition focus:outline-none ${
                  dropdownOpen
                    ? 'bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5]'
                    : 'text-slate-600 dark:text-[#A9C4D5] hover:text-[#00B8B0] dark:hover:text-[#19D8E5] hover:bg-slate-100 dark:hover:bg-[#082B40]'
                }`}
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={dropdownOpen}
              >
                <Bell size={19} />
                {unreadCount > 0 ? (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#00B8B0] text-[#061B2C] text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-[#082B40] shadow-sm animate-pulse">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                ) : (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#00B8B0] dark:bg-[#19D8E5] ring-2 ring-white dark:ring-[#082B40]" />
                )}
              </button>

              {/* Responsive Notification Popup Preview Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Dropdown Header */}
                  <div className="p-3.5 px-4 border-b border-slate-100 dark:border-[#24566B] flex items-center justify-between bg-slate-50/70 dark:bg-[#061B2C]/50">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        disabled={loading}
                        className="text-[11px] font-bold text-[#00B8B0] hover:underline flex items-center gap-1"
                      >
                        <CheckCircle2 size={12} />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  {/* Notification Items List */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {recentNotifications.length === 0 ? (
                      <div className="py-10 text-center px-4">
                        <div className="w-10 h-10 rounded-full bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] mx-auto flex items-center justify-center mb-2">
                          <Bell size={18} />
                        </div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          You're all caught up!
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          No unread notifications or alerts.
                        </p>
                      </div>
                    ) : (
                      recentNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleOpenItem(notif)}
                          className={`p-3.5 px-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition flex items-start gap-3 ${
                            !notif.is_read ? 'bg-[#00B8B0]/5 dark:bg-[#00B8B0]/10' : ''
                          }`}
                        >
                          {/* Type / Category Icon */}
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                              notif.category === 'HOLIDAY' || notif.type === 'HOLIDAY'
                                ? 'bg-amber-500/15 text-amber-500 dark:text-amber-400 border border-amber-500/30'
                                : notif.category === 'URGENT' || notif.priority === 'URGENT'
                                  ? 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30'
                                  : notif.category === 'ANNOUNCEMENT'
                                    ? 'bg-[#19D8E5]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#19D8E5]/30'
                                    : 'bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] border border-[#00B8B0]/30'
                            }`}
                          >
                            {notif.category === 'HOLIDAY' ? (
                              <Calendar size={15} />
                            ) : notif.category === 'URGENT' ? (
                              <AlertCircle size={15} />
                            ) : notif.category === 'ANNOUNCEMENT' ? (
                              <Megaphone size={15} />
                            ) : (
                              <Bell size={15} />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {notif.title}
                              </h4>
                              {!notif.is_read && (
                                <span className="w-2 h-2 rounded-full bg-[#00B8B0] dark:bg-[#19D8E5] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                              <span>From: {notif.sender_name || 'System'}</span>
                              <span>•</span>
                              <span>
                                {notif.created_at
                                  ? new Date(notif.created_at).toLocaleDateString([], {
                                      month: 'short',
                                      day: 'numeric',
                                    })
                                  : 'Recently'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Dropdown Footer: Full History Link */}
                  <div className="p-2.5 px-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate(historyRoute);
                      }}
                      className="text-xs font-bold text-[#00B8B0] hover:text-[#009E97] dark:text-[#19D8E5] transition flex items-center justify-center gap-1.5 w-full py-1"
                    >
                      <span>View All Notifications & History</span>
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Chip matching Reference Image */}
            <div
              onClick={() => navigate(isHRorAdmin ? '/admin/profile' : '/employee/profile')}
              className="flex items-center gap-2.5 pl-1 py-1 cursor-pointer group"
            >
              <div className="relative">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/50 group-hover:ring-2 group-hover:ring-[#00B8B0]/50 transition"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#082B40]" />
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {userName}
                </div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-[#A9C4D5] leading-tight">
                  {userRole}
                </div>
              </div>
              <ChevronDown
                size={14}
                className="text-slate-400 group-hover:text-[#00B8B0] dark:group-hover:text-[#19D8E5] transition"
              />
            </div>

            {/* Logout Icon Button in Header Navbar */}
            <button
              onClick={handleLogoutClick}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-[#A9C4D5] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition focus:outline-none"
              title="Sign Out / Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Full Notification Details Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 z-50 bg-[#061B2C]/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#24566B]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] dark:text-[#19D8E5] flex items-center justify-center shrink-0">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedNotif.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {selectedNotif.category || 'General'}
                    </span>
                    {selectedNotif.priority === 'URGENT' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                        Urgent
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedNotif(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedNotif.message}
                </p>
              </div>

              {/* Metadata Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                    Sender Information
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <User size={13} className="text-blue-500" />
                    {selectedNotif.sender_name || 'System Administrator'}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    Role: {selectedNotif.sender_role || 'ADMIN'}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                    Sent Date & Time
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock size={13} className="text-emerald-500" />
                    {selectedNotif.created_at
                      ? new Date(selectedNotif.created_at).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Today'}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {selectedNotif.created_at
                      ? new Date(selectedNotif.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>

                {selectedNotif.recipient_name && (
                  <div className="col-span-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-semibold text-slate-400 block mb-0.5">
                      Targeted Recipient
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {selectedNotif.recipient_name} ({selectedNotif.recipient_employee_code})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedNotif(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
