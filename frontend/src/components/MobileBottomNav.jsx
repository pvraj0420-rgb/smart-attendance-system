import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Clock, FileText, Settings, Bot } from 'lucide-react';

const MobileBottomNav = ({ role, onOpenAIChat }) => {
  const basePath = role === 'ADMIN_HR' ? '/admin' : '/employee';

  return (
    <nav className="mobile-bottom-nav">
      {/* 1. Home */}
      <NavLink
        to={`${basePath}/dashboard`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LayoutDashboard size={20} />
        <span>Home</span>
      </NavLink>

      {/* 2. Punch-In */}
      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <Clock size={20} />
        <span>Punch-In</span>
      </NavLink>

      {/* 3. AI Center Floating Bubble */}
      <button
        type="button"
        className="mobile-nav-ai-bubble"
        onClick={onOpenAIChat}
        title="Ask Smart Attendance AI"
      >
        <Bot size={22} color="#ffffff" />
      </button>

      {/* 4. Logs */}
      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <FileText size={20} />
        <span>Logs</span>
      </NavLink>

      {/* 5. Settings */}
      <NavLink
        to={role === 'ADMIN_HR' ? '/admin/settings' : '/employee/profile'}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <Settings size={20} />
        <span>Settings</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
