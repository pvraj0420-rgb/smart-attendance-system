import React, { useState, useContext, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  Clock,
  FileText,
  Calendar,
  PartyPopper,
  DollarSign,
  User,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Bot,
  Search,
  CheckCircle2,
  Settings,
  Bell,
  ShieldCheck,
} from 'lucide-react';
import AIChatbotModal from '../components/AIChatbotModal';
import MobileBottomNav from '../components/MobileBottomNav';
import Footer from '../components/layout/Footer';
import Header from '../components/layout/Header';
import GlobalSearchModal from '../components/GlobalSearchModal';
import '../styles/authenticated-theme.css';

const CorporateShieldLogo = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] flex items-center justify-center text-white shadow-md shadow-[#00B8B0]/30 shrink-0">
    <ShieldCheck size={20} className="text-white" />
  </div>
);

const employeeNavItems = [
  { name: 'Dashboard', path: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Punch-In', path: '/employee/attendance', icon: Clock },
  { name: 'Attendance Logs', path: '/employee/attendance', icon: FileText },
  { name: 'My Leaves', path: '/employee/leaves', icon: Calendar },
  { name: 'Holidays', path: '/employee/holidays', icon: PartyPopper },
  { name: 'Notifications', path: '/employee/notifications', icon: Bell },
  { name: 'My Payslips', path: '/employee/payroll', icon: DollarSign },
  { name: 'Settings', path: '/employee/profile', icon: Settings },
];

const EmployeeLayout = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // Check system preference or saved theme
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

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

  const userName = user?.name || 'Vraj Patel';
  const userRole = user?.role === 'ADMIN_HR' ? 'Admin' : user?.role || 'Employee';
  const userAvatar =
    user?.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=00B8B0&color=fff`;

  return (
    <div className={`authenticated-app-root min-h-screen ${darkMode ? 'dark' : ''}`}>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/75 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Option 6 Teal-Blue Corporate) */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-60 bg-[#061B2C] text-white flex flex-col justify-between p-4 transition-transform duration-300 ease-in-out lg:translate-x-0 border-r border-[#24566B] ${
          mobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto pr-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-3 mb-6 border-b border-[#24566B]">
            <div className="flex items-center gap-3">
              <CorporateShieldLogo />
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block leading-tight">
                  Smart Attendance
                </span>
                <span className="text-[10px] text-[#A9C4D5] font-medium tracking-wide">
                  Work Smarter. Be Present.
                </span>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden text-[#A9C4D5] hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="space-y-1.5 flex-1">
            {employeeNavItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25 font-bold'
                        : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
                    }`
                  }
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{item.name}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Bottom Profile Chip */}
          <div className="pt-4 border-t border-[#24566B] space-y-3">
            <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#082B40] border border-[#24566B]">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate leading-tight">
                    {userName}
                  </div>
                  <div className="text-[10px] text-[#A9C4D5] truncate">{userRole}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-[#A9C4D5] hover:text-rose-400 p-1.5 rounded-lg transition"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-60 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <Header
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
          onOpenAppGrid={() => setAiChatOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          userName={userName}
          userRole={userRole}
          userAvatar={userAvatar}
          onLogout={handleLogout}
        />

        {/* Dynamic Page Router Outlet */}
        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-8 max-w-[1500px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Floating AI Assistant */}
      <button
        onClick={() => setAiChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
        title="Ask Smart Attendance AI"
      >
        <Bot size={22} />
      </button>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <AIChatbotModal isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />
      <MobileBottomNav role="EMPLOYEE" onOpenAIChat={() => setAiChatOpen(true)} />
    </div>
  );
};

export default EmployeeLayout;
