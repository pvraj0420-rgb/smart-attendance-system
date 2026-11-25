import React from 'react';
import { NavLink } from 'react-router-dom';
import { LuLayoutDashboard, LuClock, LuFileText, LuSettings, LuBot } from 'react-icons/lu';

const MobileBottomNav = ({ role, onOpenAIChat }) => {
  const isAdm = role === 'ADMIN_HR' || role === 'admin' || role === 'hr_admin';
  const basePath = isAdm ? '/admin' : '/employee';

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

      {/* 2. Punch-In / Attendance */}
      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuClock size={20} />
        <span>{isAdm ? 'Attendance' : 'Punch-In'}</span>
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

      {/* 4. Staff / Leaves */}
      <NavLink
        to={isAdm ? '/admin/employees' : '/employee/leaves'}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuFileText size={20} />
        <span>{isAdm ? 'Staff' : 'Leaves'}</span>
      </NavLink>

      {/* 5. Settings / Profile */}
      <NavLink
        to={isAdm ? '/admin/settings' : '/employee/profile'}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LuSettings size={20} />
        <span>{isAdm ? 'Settings' : 'Profile'}</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
