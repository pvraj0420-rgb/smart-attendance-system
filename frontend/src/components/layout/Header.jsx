import React from 'react';
import { Menu, Search, Sun, Moon, Bell, Grid, ChevronDown } from 'lucide-react';

const Header = ({
  onToggleSidebar,
  darkMode,
  onToggleTheme,
  notificationCount = 5,
  onOpenNotifications,
  onOpenAppGrid,
  onOpenSearch,
  userName = 'John Doe',
  userRole = 'Super Admin',
  userAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop'
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-6 py-3 transition-colors">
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
            className="relative w-full max-w-md hidden sm:block cursor-pointer group"
          >
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-hover:text-blue-500 transition">
              <Search size={16} />
            </div>
            <input
              type="text"
              readOnly
              onClick={onOpenSearch}
              placeholder="Search for employees, attendance, leaves..."
              className="w-full pl-9 pr-12 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl group-hover:border-blue-500/60 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 cursor-pointer transition"
            />
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 bg-slate-200/60 dark:bg-slate-700/60 px-1.5 py-0.5 rounded border border-slate-300/60 dark:border-slate-600">
                ⌘K
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Light / Dark Mode Toggle Pill */}
          <button
            onClick={onToggleTheme}
            className="relative w-14 h-7 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-between px-1.5 transition-colors focus:outline-none"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <Sun size={13} className="text-amber-500" />
            <div
              className={`w-5 h-5 bg-white dark:bg-blue-600 rounded-full shadow-sm transform transition-transform duration-200 ${
                darkMode ? 'translate-x-1' : '-translate-x-1'
              }`}
            />
            <Moon size={13} className="text-indigo-400" />
          </button>

          {/* Notifications Icon */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Notifications"
          >
            <Bell size={19} />
            {notificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-white dark:border-slate-900">
                {notificationCount}
              </span>
            )}
          </button>

          {/* App Switcher Grid Icon */}
          <button
            onClick={onOpenAppGrid}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="AI Tools & Apps"
          >
            <Grid size={19} />
          </button>

          {/* Divider */}
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

          {/* User Profile Chip */}
          <div className="flex items-center gap-2.5 pl-1 py-1 cursor-pointer group">
            <img
              src={userAvatar}
              alt={userName}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover:ring-2 group-hover:ring-blue-500/30 transition"
            />
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {userName}
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                {userRole}
              </div>
            </div>
            <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
