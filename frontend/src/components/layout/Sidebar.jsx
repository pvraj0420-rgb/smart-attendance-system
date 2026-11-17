import React, { useContext, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { LuUsers, LuLayoutDashboard, LuClock, LuCalendar, LuBuilding2, LuBriefcase, LuGitBranch, LuTimer, LuPartyPopper, LuDollarSign, LuTrendingUp, LuChartColumn as LuFileBarChart2, LuBell, LuSettings, LuShieldAlert, LuShieldCheck, LuSquareTerminal as LuTerminalSquare, LuLogOut, LuX, LuFileText, LuChevronLeft, LuChevronRight, LuChevronDown } from 'react-icons/lu';

const CorporateShieldLogo = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] flex items-center justify-center text-white shadow-md shadow-[#00B8B0]/30 shrink-0">
    <LuShieldCheck size={20} className="text-white" />
  </div>
);

const adminMainNavItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LuLayoutDashboard, permission: 'dashboard.view' },
  { name: 'Punch-In / Logs', path: '/admin/attendance', icon: LuClock, permission: 'attendance.view' },
  { name: 'Employees', path: '/admin/employees', icon: LuUsers, permission: 'employee.view' },
  { name: 'Leaves', path: '/admin/leaves', icon: LuCalendar, permission: 'leave.view' },
  { name: 'Departments', path: '/admin/departments', icon: LuBuilding2, permission: 'employee.view' },
  { name: 'Designations', path: '/admin/designations', icon: LuBriefcase, permission: 'employee.view' },
  { name: 'Branches', path: '/admin/branches', icon: LuGitBranch, permission: 'employee.view' },
  { name: 'Shifts', path: '/admin/shifts', icon: LuTimer, permission: 'attendance.view' },
  { name: 'Holidays', path: '/admin/holidays', icon: LuPartyPopper, permission: 'holiday.view' },
  { name: 'Payroll', path: '/admin/payroll', icon: LuDollarSign, permission: 'payroll.view' },
  { name: 'Analytics', path: '/admin/performance', icon: LuTrendingUp, permission: 'dashboard.analytics.view' },
  { name: 'Reports', path: '/admin/reports', icon: LuFileBarChart2, permission: 'reports.attendance.view' },
];

const adminOtherNavItems = [
  { name: 'Notifications', path: '/admin/notifications', icon: LuBell, permission: 'notification.view' },
  { name: 'System Settings', path: '/admin/settings', icon: LuSettings, permission: 'settings.view' },
  { name: 'Roles & User Access', path: '/admin/roles-permissions', icon: LuShieldAlert, any: ['role.view', 'permission.assign', 'user.manage'] },
  { name: 'System Logs', path: '/admin/logs', icon: LuTerminalSquare, permission: 'logs.audit.view' },
];

const employeeNavItems = [
  { name: 'Dashboard', path: '/employee/dashboard', icon: LuLayoutDashboard },
  { name: 'Punch-In', path: '/employee/attendance', icon: LuClock },
  { name: 'Attendance Logs', path: '/employee/attendance', icon: LuFileText },
  { name: 'My Leaves', path: '/employee/leaves', icon: LuCalendar },
  { name: 'Holidays', path: '/employee/holidays', icon: LuPartyPopper },
  { name: 'Notifications', path: '/employee/notifications', icon: LuBell },
  { name: 'My Payslips', path: '/employee/payroll', icon: LuDollarSign },
  { name: 'Settings', path: '/employee/profile', icon: LuSettings },
];

/**
 * Portal-based Tooltip for Collapsed Sidebar Icons
 * Mounts directly to document.body with fixed coordinates computed from the target icon,
 * ensuring tooltips are NEVER clipped by parent overflow-hidden or overflow-y-auto containers.
 */
const SidebarTooltip = ({ children, text, isCollapsed, customContent }) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const handleMouseEnter = () => {
    if (!isCollapsed) return;
    updatePosition();
    setVisible(true);
  };

  const handleMouseLeave = () => {
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const handleScrollOrResize = () => setVisible(false);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [visible]);

  if (!isCollapsed) {
    return children;
  }

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      className="relative flex justify-center w-full"
    >
      {children}
      {visible && typeof document !== 'undefined' && createPortal(
        <div
          role="tooltip"
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform: 'translateY(-50%)',
          }}
          className="px-2.5 py-1.5 bg-[#082B40] text-white text-xs font-semibold rounded-lg shadow-2xl border border-[#24566B] whitespace-nowrap z-[99999] pointer-events-none flex items-center transition-opacity duration-150 animate-in fade-in"
        >
          {customContent ? customContent : <span>{text}</span>}
          {/* Subtle Pointer Arrow pointing to icon */}
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#082B40]" />
        </div>,
        document.body
      )}
    </div>
  );
};

/**
 * Portal-based Floating Submenu Panel for Collapsed Sidebar
 * Renders into document.body to prevent clipping when nested sub-items exist.
 */
const SidebarSubmenuPortal = ({ children, item, isCollapsed, onClose }) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const timeoutRef = useRef(null);
  const Icon = item.icon;

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.top,
      left: rect.right + 10,
    });
  };

  const handleMouseEnter = () => {
    if (!isCollapsed) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    updatePosition();
    setOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, 150);
  };

  useEffect(() => {
    if (!open) return;
    const handleScrollOrResize = () => setOpen(false);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  if (!isCollapsed) {
    return children;
  }

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative flex justify-center w-full"
    >
      {children}
      {open && typeof document !== 'undefined' && createPortal(
        <div
          onMouseEnter={() => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setOpen(true);
          }}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
          className="min-w-[200px] bg-[#082B40] border border-[#24566B] rounded-2xl shadow-2xl p-2.5 z-[99999] transition-all duration-150 animate-in fade-in"
        >
          <div className="px-2 py-1.5 text-xs font-bold text-white border-b border-[#24566B] mb-1.5 flex items-center gap-2">
            <Icon size={14} className="text-[#00B8B0]" />
            <span>{item.name}</span>
          </div>
          <div className="space-y-1">
            {item.subItems?.map((sub) => (
              <NavLink
                key={sub.path}
                to={sub.path}
                onClick={() => {
                  setOpen(false);
                  onClose?.();
                }}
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
        </div>,
        document.body
      )}
    </div>
  );
};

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
    if (hasSubmenu) {
      return (
        <SidebarSubmenuPortal item={item} isCollapsed={isCollapsed} onClose={onClose}>
          <button
            type="button"
            onClick={() => setSubmenuOpen((prev) => !prev)}
            className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-150 ${
              isParentActive
                ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25'
                : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
            }`}
            aria-label={item.name}
          >
            <Icon size={19} className="shrink-0" />
          </button>
        </SidebarSubmenuPortal>
      );
    }

    return (
      <SidebarTooltip text={item.name} isCollapsed={isCollapsed}>
        <NavLink
          to={item.path}
          onClick={onClose}
          aria-label={item.name}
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
      </SidebarTooltip>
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
          <LuChevronDown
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
        className={`sidebar-shell fixed top-0 left-0 z-50 h-screen bg-[#061B2C] text-white flex flex-col justify-between p-4 transition-all duration-300 ease-in-out lg:translate-x-0 border-r border-[#24566B] ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } ${isCollapsed ? 'w-20' : 'w-64'}`}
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
            <LuChevronRight size={14} className="stroke-[2.5] ml-0.5" />
          ) : (
            <LuChevronLeft size={14} className="stroke-[2.5] mr-0.5" />
          )}
        </button>

        <div
          className="sidebar-scroll-container flex flex-col h-full overflow-y-auto overflow-x-hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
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

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden text-[#A9C4D5] hover:text-white p-1 rounded-md"
            >
              <LuX size={18} />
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
                  <LuLogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                {/* Collapsed Avatar with Tooltip */}
                <SidebarTooltip
                  isCollapsed={isCollapsed}
                  customContent={
                    <div>
                      <div className="font-bold text-white">{userName}</div>
                      <div className="text-[10px] text-[#00B8B0]">{roleDisplay}</div>
                    </div>
                  }
                >
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-[#00B8B0]/60 shrink-0 cursor-pointer hover:border-[#19D8E5] transition"
                  />
                </SidebarTooltip>

                {/* Collapsed Sign Out Icon Button with Tooltip */}
                <SidebarTooltip text="Sign Out" isCollapsed={isCollapsed}>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors border border-rose-500/20"
                    aria-label="Sign Out"
                  >
                    <LuLogOut size={16} />
                  </button>
                </SidebarTooltip>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
