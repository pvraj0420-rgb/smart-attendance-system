import React, { useState, useContext, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import AIChatbotModal from '../components/AIChatbotModal';
import GlobalSearchModal from '../components/GlobalSearchModal';
import MobileBottomNav from '../components/MobileBottomNav';
import { Bot } from 'lucide-react';
import '../styles/authenticated-theme.css';

const AdminLayout = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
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

  return (
    <div className={`authenticated-app-root min-h-screen ${darkMode ? 'dark' : ''}`}>
      {/* Fixed Left Sidebar */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        onOpenHelp={() => setAiChatOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="lg:pl-60 flex flex-col min-h-screen">
        {/* Top Header */}
        <Header
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
          notificationCount={0}
          onOpenNotifications={() => navigate('/admin/notifications')}
          onOpenAppGrid={() => setAiChatOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          userName={user?.name || 'Administrator'}
          userRole={user?.role === 'ADMIN_HR' ? 'HR Admin' : user?.role || 'Administrator'}
          userAvatar={
            user?.photo ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=00B8B0&color=fff`
          }
          onLogout={handleLogout}
        />

        {/* Dynamic Page Router Outlet */}
        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Floating AI Assistant Trigger */}
      <button
        onClick={() => setAiChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
        title="Open Smart Attendance AI Assistant"
      >
        <Bot size={22} />
      </button>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* AI Chatbot Modal / Drawer */}
      <AIChatbotModal isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />

      {/* Mobile Sticky Bottom Navigation */}
      <MobileBottomNav role="ADMIN_HR" onOpenAIChat={() => setAiChatOpen(true)} />
    </div>
  );
};

export default AdminLayout;
