import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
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
  ArrowRight,
  LogOut,
  X,
  FileText,
} from 'lucide-react';

const CorporateShieldLogo = () => (
  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] flex items-center justify-center text-white shadow-md shadow-[#00B8B0]/30 shrink-0">
    <ShieldCheck size={20} className="text-white" />
  </div>
);

const mainNavItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Punch-In / Logs', path: '/admin/attendance', icon: Clock },
  { name: 'Employees', path: '/admin/employees', icon: Users },
  { name: 'Leaves', path: '/admin/leaves', icon: Calendar },
  { name: 'Departments', path: '/admin/departments', icon: Building2 },
  { name: 'Designations', path: '/admin/designations', icon: Briefcase },
  { name: 'Branches', path: '/admin/branches', icon: GitBranch },
  { name: 'Shifts', path: '/admin/shifts', icon: Timer },
  { name: 'Holidays', path: '/admin/holidays', icon: PartyPopper },
  { name: 'Payroll', path: '/admin/payroll', icon: DollarSign },
  { name: 'Analytics', path: '/admin/performance', icon: TrendingUp },
  { name: 'Reports', path: '/admin/reports', icon: FileBarChart2 },
];

const Sidebar = ({ isOpen, onClose, onOpenHelp, onLogout }) => {
  const { user, isSuperAdmin, userRole } = useContext(AuthContext);

  const othersNavItems = [
    { name: 'Notifications', path: '/admin/notifications', icon: Bell },
    ...(isSuperAdmin
      ? [
          { name: 'System Settings', path: '/admin/settings', icon: Settings },
          { name: 'Roles & Permissions', path: '/admin/roles-permissions', icon: ShieldAlert },
          { name: 'System Logs', path: '/admin/logs', icon: TerminalSquare },
        ]
      : []),
  ];

  const userName = user?.name || 'Administrator';
  const roleDisplay = isSuperAdmin ? 'Super Admin' : userRole || 'Admin';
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
        className={`fixed top-0 left-0 z-50 h-screen w-60 bg-[#061B2C] text-white flex flex-col justify-between p-4 transition-transform duration-300 ease-in-out lg:translate-x-0 border-r border-[#24566B] ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto pr-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-3 mb-5 border-b border-[#24566B]">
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
              onClick={onClose}
              className="lg:hidden text-[#A9C4D5] hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4 flex-1">
            {/* MAIN HR SECTION */}
            <div>
              <div className="text-[10px] font-bold tracking-wider text-[#A9C4D5]/70 uppercase px-2 mb-2">
                MAIN MENU
              </div>
              <div className="space-y-1">
                {mainNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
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
                })}
              </div>
            </div>

            {/* SYSTEM ADMIN SECTION */}
            {othersNavItems.length > 0 && (
              <div>
                <div className="text-[10px] font-bold tracking-wider text-[#A9C4D5]/70 uppercase px-2 mb-2">
                  {isSuperAdmin ? 'SYSTEM CONTROLS' : 'COMMUNICATION'}
                </div>
                <div className="space-y-1">
                  {othersNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                            isActive
                              ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/25 font-bold'
                              : 'text-[#A9C4D5] hover:bg-[#082B40] hover:text-white'
                          }`
                        }
                      >
                        <div className="flex items-center gap-3 truncate">
                          <Icon size={17} className="shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </div>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Profile Chip matching Reference Image */}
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
                  <div className="text-[10px] text-[#A9C4D5] truncate">{roleDisplay}</div>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="text-[#A9C4D5] hover:text-rose-400 p-1.5 rounded-lg transition"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
