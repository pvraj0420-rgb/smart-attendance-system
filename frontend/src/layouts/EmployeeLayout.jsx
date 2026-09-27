import React, { useState, useContext } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  Clock,
  Calendar,
  PartyPopper,
  DollarSign,
  User,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Bot
} from 'lucide-react';
import AIChatbotModal from '../components/AIChatbotModal';
import MobileBottomNav from '../components/MobileBottomNav';
import Footer from '../components/layout/Footer';

const employeeNavItems = [
  { name: 'Dashboard', path: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Clock In / Out', path: '/employee/attendance', icon: Clock },
  { name: 'My Leaves', path: '/employee/leaves', icon: Calendar },
  { name: 'Holidays', path: '/employee/holidays', icon: PartyPopper },
  { name: 'My Payslips', path: '/employee/payroll', icon: DollarSign },
  { name: 'My Profile', path: '/employee/profile', icon: User },
];

const EmployeeLayout = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className={`min-h-screen bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors ${darkMode ? 'dark' : ''}`}>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-52 bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#0f172a] text-white flex flex-col justify-between p-3.5 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto pr-1">
          {/* Brand */}
          <div className="flex items-center justify-between px-2 py-2 mb-4 border-b border-blue-800/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-white shadow-inner">
                <User size={18} />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block leading-none">
                  Smart HRM
                </span>
                <span className="text-[10px] text-blue-300 font-semibold tracking-wide">
                  Employee Portal
                </span>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden text-slate-300 hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4 flex-1">
            <div>
              <div className="text-[10px] font-bold tracking-wider text-blue-300/60 uppercase px-2 mb-1.5">
                SELF SERVICE
              </div>
              <div className="space-y-0.5">
                {employeeNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm font-bold'
                            : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Logout */}
          <div className="pt-3 border-t border-blue-800/40 mt-2">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:text-rose-100 rounded-lg transition"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-52 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-6 py-3 transition-colors">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <Menu size={20} />
              </button>
              <div className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>Smart HRM</span>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-900">
                  Self-Service
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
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

              {/* Profile Chip */}
              <div className="flex items-center gap-2.5 pl-2 py-1 cursor-pointer">
                <img
                  src={user?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Employee')}&background=2563eb&color=fff`}
                  alt={user?.name || 'User'}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    {user?.name || 'Employee'}
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                    {user?.designation?.name || user?.employee?.designation?.name || user?.role || 'Staff Member'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Router Outlet */}
        <main className="flex-1 p-4 lg:p-6 pb-20 lg:pb-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Floating AI Assistant */}
      <button
        onClick={() => setAiChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
        title="Ask Smart HR AI"
      >
        <Bot size={24} />
      </button>

      <AIChatbotModal isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />
      <MobileBottomNav role="EMPLOYEE" onOpenAIChat={() => setAiChatOpen(true)} />
    </div>
  );
};

export default EmployeeLayout;
