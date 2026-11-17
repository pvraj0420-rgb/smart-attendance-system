import React, { useState, useContext, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useSidebar } from '../context/SidebarContext';
import Sidebar from '../components/layout/Sidebar';
import AIChatbotModal from '../components/AIChatbotModal';
import MobileBottomNav from '../components/MobileBottomNav';
import Footer from '../components/layout/Footer';
import Header from '../components/layout/Header';
import GlobalSearchModal from '../components/GlobalSearchModal';
import { LuBot } from 'react-icons/lu';
import '../styles/authenticated-theme.css';

const EmployeeLayout = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const { isCollapsed, toggleCollapse } = useSidebar();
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

  const userName = user?.name || 'Employee';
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

      {/* Shared Left Sidebar (Employee Mode) */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        onOpenHelp={() => setAiChatOpen(true)}
        onLogout={handleLogout}
        role="employee"
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />

      {/* Main Content Area (Auto-adjusts width smoothly) */}
      <div
        className={`${
          isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        } flex flex-col min-h-screen transition-all duration-300 ease-in-out`}
      >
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
        className="fixed bottom-20 lg:bottom-12 right-6 lg:right-8 z-40 w-12 h-12 rounded-full bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center focus:outline-none"
        title="Ask Smart Attendance AI"
      >
        <LuBot size={22} />
      </button>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <AIChatbotModal isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />
      <MobileBottomNav role="EMPLOYEE" onOpenAIChat={() => setAiChatOpen(true)} />
    </div>
  );
};

export default EmployeeLayout;
