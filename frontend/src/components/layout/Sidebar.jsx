import React, { useContext, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import {
  Users,
  LayoutDashboard,
  Clock,
  Calendar,
  Building2,
  Briefcase,
  GitBranch,
  Timer,
  PartyPopper,
  DollarSign,
  TrendingUp,
  FileBarChart2,
  Bell,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TerminalSquare,
  LogOut,
  X,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

const CorporateShieldLogo = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] flex items-center justify-center text-white shadow-md shadow-[#00B8B0]/30 shrink-0">
    <ShieldCheck size={20} className="text-white" />
  </div>
);

const adminMainNavItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
  { name: 'Punch-In / Logs', path: '/admin/attendance', icon: Clock, permission: 'attendance.view' },
  { name: 'Employees', path: '/admin/employees', icon: Users, permission: 'employee.view' },
  { name: 'Leaves', path: '/admin/leaves', icon: Calendar, permission: 'leave.view' },
  { name: 'Departments', path: '/admin/departments', icon: Building2, permission: 'employee.view' },
  { name: 'Designations', path: '/admin/designations', icon: Briefcase, permission: 'employee.view' },
  { name: 'Branches', path: '/admin/branches', icon: GitBranch, permission: 'employee.view' },
  { name: 'Shifts', path: '/admin/shifts', icon: Timer, permission: 'attendance.view' },
  { name: 'Holidays', path: '/admin/holidays', icon: PartyPopper, permission: 'holiday.view' },
  { name: 'Payroll', path: '/admin/payroll', icon: DollarSign, permission: 'payroll.view' },
  { name: 'Analytics', path: '/admin/performance', icon: TrendingUp, permission: 'dashboard.analytics.view' },
  { name: 'Reports', path: '/admin/reports', icon: FileBarChart2, permission: 'reports.attendance.view' },
];

const adminOtherNavItems = [
  { name: 'Notifications', path: '/admin/notifications', icon: Bell, permission: 'notification.view' },
  { name: 'System Settings', path: '/admin/settings', icon: Settings, permission: 'settings.view' },
  { name: 'Roles & User Access', path: '/admin/roles-permissions', icon: ShieldAlert, any: ['role.view', 'permission.assign', 'user.manage'] },
  { name: 'System Logs', path: '/admin/logs', icon: TerminalSquare, permission: 'logs.audit.view' },
];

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

/**
 * Reusable NavItem Component supporting:
 * - Expanded view: direct NavLink or Accordion Submenu
 * - Collapsed view: compact icon-only with Tooltip or Floating Submenu Panel
 */
const NavItem = ({ item, isCollapsed, onClose }) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const location = useLocation();
  const Icon = item.icon;
  const hasSubmenu = Array.isArray(item.subItems) && item.subItems.length > 0;
  const isParentActive = hasSubmenu
    ? item.subItems.some((sub) => location.pathname === sub.path) || location.pathname === item.path
    : location.pathname === item.path;

  // --- COLLAPSED STATE ---
  if (isCollapsed) {
    return (
      <div className="relative group/navitem flex justify-center">
        {hasSubmenu ? (
          <button
            type="button"
            onClick={() => setSubmenuOpen((prev) => !prev)}
            className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-150 ${
              isParentActive
                ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25'
                : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
            }`}
            title={item.name}
          >
            <Icon size={19} className="shrink-0" />
          </button>
        ) : (
          <NavLink
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-150 ${
                isActive
                  ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25 font-bold'
                  : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
              }`
            }
          >
            <Icon size={19} className="shrink-0" />
          </NavLink>
        )}

        {/* Hover Floating Tooltip (No Submenu) */}
        {!hasSubmenu && (
          <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#082B40] text-white text-xs font-semibold rounded-lg shadow-xl border border-[#24566B] whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/navitem:opacity-100 transition-opacity duration-150 flex items-center">
            <span>{item.name}</span>
            <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#082B40]" />
          </div>
        )}

        {/* Floating Submenu Panel (When Nested Submenu Exists) */}
        {hasSubmenu && (
          <div className="absolute left-full ml-3 top-0 min-w-[200px] bg-[#082B40] border border-[#24566B] rounded-2xl shadow-2xl p-2.5 z-50 invisible group-hover/navitem:visible opacity-0 group-hover/navitem:opacity-100 transition-all duration-150">
            <div className="px-2 py-1.5 text-xs font-bold text-white border-b border-[#24566B] mb-1.5 flex items-center gap-2">
              <Icon size={14} className="text-[#00B8B0]" />
              <span>{item.name}</span>
            </div>
            <div className="space-y-1">
              {item.subItems.map((sub) => (
                <NavLink
                  key={sub.path}
                  to={sub.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      isActive
                        ? 'bg-[#00B8B0]/20 text-[#00B8B0] font-bold'
                        : 'text-[#A9C4D5] hover:bg-[#061B2C] hover:text-white'
                    }`
                  }
                >
                  <span className="truncate">{sub.name}</span>
                </NavLink>
              ))}
            </div>
            <div className="absolute right-full top-3 border-4 border-transparent border-r-[#082B40]" />
          </div>
        )}
      </div>
    );
  }

  // --- EXPANDED STATE ---
  if (hasSubmenu) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setSubmenuOpen((prev) => !prev)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
            isParentActive
              ? 'bg-[#082B40] text-white font-bold'
              : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
          }`}
        >
          <div className="flex items-center gap-3 truncate">
            <Icon size={17} className="shrink-0" />
            <span className="truncate">{item.name}</span>
          </div>
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 text-[#A9C4D5] ${
              submenuOpen ? 'rotate-180 text-white' : ''
            }`}
          />
        </button>

        {submenuOpen && (
          <div className="pl-6 space-y-1 border-l border-[#24566B]/50 ml-4 py-1">
            {item.subItems.map((sub) => (
              <NavLink
                key={sub.path}
                to={sub.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition ${
                    isActive
                      ? 'text-[#00B8B0] font-bold bg-[#00B8B0]/10'
                      : 'text-[#A9C4D5] hover:text-white hover:bg-[#082B40]/60'
                  }`
                }
              >
                <span className="truncate">{sub.name}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
    
  }

  return (
    <NavLink
      to={item.path}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
          isActive
            ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25 font-bold'
            : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
        }`
      }
    >
      <Icon size={17} className="shrink-0" />
      <span className="truncate">{item.name}</span>
    </NavLink>
  );
};

const Sidebar = ({
  isOpen,
  onClose,
  onOpenHelp,
  onLogout,
  role = 'admin',
  isCollapsed: propIsCollapsed,
  onToggleCollapse: propOnToggleCollapse
}) => {
  const { user, isSuperAdmin, userRole, hasPermission, hasAnyPermission } = useContext(AuthContext);
  const sidebarContext = useSidebar();

  // Support controlled props or fallback to SidebarContext
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : sidebarContext.isCollapsed;
  const toggleCollapse = propOnToggleCollapse || sidebarContext.toggleCollapse;

  const isEmployee = role === 'employee' || userRole === 'Employee';

  const visibleMainItems = isEmployee
    ? employeeNavItems
    : adminMainNavItems.filter((item) => hasPermission(item.permission));

  const visibleOtherItems = isEmployee
    ? []
    : adminOtherNavItems.filter((item) => {
        if (item.any) return hasAnyPermission(item.any);
        return hasPermission(item.permission);
      });

  const userName = user?.name || (isEmployee ? 'Employee' : 'Administrator');
  const roleDisplay = isSuperAdmin ? 'Super Admin' : userRole || (isEmployee ? 'Employee' : 'Admin');
  const userAvatar =
    user?.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=00B8B0&color=fff`;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/75 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-[#061B2C] text-white flex flex-col justify-between p-4 transition-all duration-300 ease-in-out lg:translate-x-0 border-r border-[#24566B] ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } ${isCollapsed ? 'w-20' : 'w-60'}`}
      >
        {/* Desktop Collapse / Expand Toggle Arrow Button on Right Border */}
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          className="hidden lg:flex items-center justify-center absolute -right-3.5 top-6 w-7 h-7 rounded-full bg-[#082B40] text-[#00B8B0] hover:text-white hover:bg-[#00B8B0] border border-[#24566B] shadow-lg transition-all duration-200 z-50 cursor-pointer focus:outline-none"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight size={14} className="stroke-[2.5] ml-0.5" />
          ) : (
            <ChevronLeft size={14} className="stroke-[2.5] mr-0.5" />
          )}
        </button>

        <div className="flex flex-col h-full overflow-y-auto pr-1 overflow-x-hidden">
          {/* Brand Header */}
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center' : 'justify-between'
            } px-2 py-3 mb-5 border-b border-[#24566B] min-h-[56px]`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <CorporateShieldLogo />
              {!isCollapsed && (
                <div className="truncate">
                  <span className="font-extrabold text-base tracking-tight text-white block leading-tight truncate">
                    Smart Attendance
                  </span>
                  <span className="text-[10px] text-[#A9C4D5] font-medium tracking-wide truncate block">
                    {isEmployee ? 'Work Smarter. Be Present.' : 'Dynamic RBAC Active'}
                  </span>
                </div>
              )}
            </div>

            {/* In-header collapse arrow toggle when expanded */}
            {!isCollapsed && (
              <button
                type="button"
                onClick={toggleCollapse}
                className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-[#A9C4D5] hover:text-white hover:bg-[#082B40] transition"
                title="Collapse Sidebar"
              >
                <ChevronLeft size={16} />
              </button>
            )}

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden text-[#A9C4D5] hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4 flex-1">
            {/* MAIN HR / EMPLOYEE SECTION */}
            {visibleMainItems.length > 0 && (
              <div>
                {!isCollapsed ? (
                  <div className="text-[10px] font-bold tracking-wider text-[#A9C4D5]/70 uppercase px-2 mb-2">
                    {isEmployee ? 'EMPLOYEE MENU' : 'MAIN MENU'}
                  </div>
                ) : (
                  <div className="w-8 h-px bg-[#24566B]/60 mx-auto my-2" />
                )}
                <div className="space-y-1">
                  {visibleMainItems.map((item, idx) => (
                    <NavItem
                      key={item.path + '-' + idx}
                      item={item}
                      isCollapsed={isCollapsed}
                      onClose={onClose}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* SYSTEM ADMIN SECTION (Admin Only) */}
            {visibleOtherItems.length > 0 && (
              <div>
                {!isCollapsed ? (
                  <div className="text-[10px] font-bold tracking-wider text-[#A9C4D5]/70 uppercase px-2 mb-2">
                    CONTROLS & NOTICES
                  </div>
                ) : (
                  <div className="w-8 h-px bg-[#24566B]/60 mx-auto my-3" />
                )}
                <div className="space-y-1">
                  {visibleOtherItems.map((item, idx) => (
                    <NavItem
                      key={item.path + '-' + idx}
                      item={item}
                      isCollapsed={isCollapsed}
                      onClose={onClose}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Profile Chip */}
          <div className="pt-4 border-t border-[#24566B] space-y-3">
            {!isCollapsed ? (
              <>
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#082B40] border border-[#24566B]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/50 shrink-0"
                    />
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">{userName}</div>
                      <div className="text-[10px] text-[#00B8B0] font-semibold truncate flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00B8B0]" />
                        {roleDisplay}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition-colors border border-rose-500/20"
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                {/* Collapsed Avatar with Tooltip */}
                <div className="relative group/profile flex justify-center">
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-[#00B8B0]/60 shrink-0 cursor-pointer hover:border-[#19D8E5] transition"
                  />
                  <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#082B40] text-white text-xs font-semibold rounded-lg shadow-xl border border-[#24566B] whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/profile:opacity-100 transition-opacity duration-150">
                    <div className="font-bold text-white">{userName}</div>
                    <div className="text-[10px] text-[#00B8B0]">{roleDisplay}</div>
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#082B40]" />
                  </div>
                </div>

                {/* Collapsed Sign Out Icon Button with Tooltip */}
                <div className="relative group/logout flex justify-center w-full">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors border border-rose-500/20"
                    title="Sign Out"
                  >
                    <LogOut size={16} />
                  </button>
                  <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-[#082B40] text-rose-400 text-xs font-bold rounded-lg shadow-xl border border-[#24566B] whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/logout:opacity-100 transition-opacity duration-150">
                    Sign Out
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#082B40]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
