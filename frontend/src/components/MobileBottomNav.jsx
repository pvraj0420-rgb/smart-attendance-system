import React from 'react';
import { NavLink } from 'react-router-dom';
import { LuLayoutDashboard, LuClock, LuFileText, LuSettings, LuBot } from 'react-icons/lu';

const MobileBottomNav = ({ role, onOpenAIChat }) => {
  const basePath = role === 'ADMIN_HR' ? '/admin' : '/employee';

  return (
    <nav className="mobile-bottom-nav">
      {/* 1. Home */}
      <NavLink
        to={`${basePath}/dashboard`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuLayoutDashboard size={20} />
        <span>Home</span>
      </NavLink>

      {/* 2. Punch-In */}
      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuClock size={20} />
        <span>Punch-In</span>
      </NavLink>

      {/* 3. AI Center Floating Bubble */}
      <button
        type="button"
        className="mobile-nav-ai-bubble"
        onClick={onOpenAIChat}
        title="Ask Smart Attendance AI"
      >
        <LuBot size={22} color="#ffffff" />
      </button>

      {/* 4. Logs */}
      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuFileText size={20} />
        <span>Logs</span>
      </NavLink>

      {/* 5. Settings */}
      <NavLink
        to={role === 'ADMIN_HR' ? '/admin/settings' : '/employee/profile'}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuSettings size={20} />
        <span>Settings</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
