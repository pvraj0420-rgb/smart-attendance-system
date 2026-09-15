import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Clock, Calendar, Bot, Users } from 'lucide-react';

const MobileBottomNav = ({ role, onOpenAIChat }) => {
  const basePath = role === 'ADMIN_HR' ? '/admin' : '/employee';

  return (
    <nav className="mobile-bottom-nav">
      <NavLink
        to={`${basePath}/dashboard`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <LayoutDashboard size={20} />
        <span>Dashboard</span>
      </NavLink>

      <NavLink
        to={`${basePath}/attendance`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <Clock size={20} />
        <span>Attendance</span>
      </NavLink>

      <button
        type="button"
        className="mobile-nav-ai-bubble"
        onClick={onOpenAIChat}
        title="Ask Smart HR AI"
      >
        <Bot size={22} color="#ffffff" />
      </button>

      <NavLink
        to={`${basePath}/leaves`}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <Calendar size={20} />
        <span>Leaves</span>
      </NavLink>

      <NavLink
        to={role === 'ADMIN_HR' ? '/admin/employees' : '/employee/profile'}
        className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
      >
        <Users size={20} />
        <span>{role === 'ADMIN_HR' ? 'Staff' : 'Profile'}</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
