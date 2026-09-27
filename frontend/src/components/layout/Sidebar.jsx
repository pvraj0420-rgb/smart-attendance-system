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
  TerminalSquare,
  ArrowRight,
  LogOut,
  X,
  ShieldCheck
} from 'lucide-react';

const mainNavItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Employees', path: '/admin/employees', icon: Users },
  { name: 'Attendance', path: '/admin/attendance', icon: Clock },
  { name: 'Leaves', path: '/admin/leaves', icon: Calendar },
  { name: 'Departments', path: '/admin/departments', icon: Building2 },
  { name: 'Designations', path: '/admin/designations', icon: Briefcase },
  { name: 'Branches', path: '/admin/branches', icon: GitBranch },
  { name: 'Shifts', path: '/admin/shifts', icon: Timer },
  { name: 'Holidays', path: '/admin/holidays', icon: PartyPopper },
  { name: 'Payroll', path: '/admin/payroll', icon: DollarSign },
  { name: 'Performance', path: '/admin/performance', icon: TrendingUp },
  { name: 'Reports', path: '/admin/reports', icon: FileBarChart2 },
];

const Sidebar = ({ isOpen, onClose, onOpenHelp, onLogout }) => {
  const { user, isSuperAdmin, userRole } = useContext(AuthContext);

  // Dynamic secondary navigation based on role rights
  const othersNavItems = [
    { name: 'Notifications', path: '/admin/notifications', icon: Bell },
    ...(isSuperAdmin
      ? [
          { name: 'System Settings', path: '/admin/settings', icon: Settings },
          { name: 'Roles & Permissions', path: '/admin/roles-permissions', icon: ShieldAlert },
          { name: 'System Logs', path: '/admin/logs', icon: TerminalSquare }
        ]
      : [])
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-52 bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#0f172a] text-white flex flex-col justify-between p-3.5 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto pr-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 py-2 mb-3 border-b border-blue-800/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-white shadow-inner">
                <Users size={18} />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block leading-none">Smart HRM</span>
                <span className="text-[9px] font-bold text-blue-300 uppercase tracking-wider">
                  {isSuperAdmin ? '👑 Super Admin' : '🛡️ HR Manager'}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-slate-300 hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4 flex-1">
            {/* MAIN SECTION */}
            <div>
              <div className="text-[10px] font-bold tracking-wider text-blue-300/60 uppercase px-2 mb-1.5">
                HR MANAGEMENT
              </div>
              <div className="space-y-0.5">
                {mainNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm font-bold'
                            : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={16} className="shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>

            {/* OTHERS / SYSTEM ADMIN SECTION */}
            <div>
              <div className="text-[10px] font-bold tracking-wider text-blue-300/60 uppercase px-2 mb-1.5">
                {isSuperAdmin ? 'SYSTEM CONTROLS' : 'COMMUNICATION'}
              </div>
              <div className="space-y-0.5">
                {othersNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm font-bold'
                            : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon size={16} className="shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </div>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Card & Logout */}
          <div className="pt-3 border-t border-blue-800/40 space-y-2 mt-2">
            <div className="bg-gradient-to-br from-blue-600/30 to-indigo-900/40 border border-blue-400/20 rounded-xl p-3 text-left">
              <div className="text-xs font-bold text-white">Need Help?</div>
              <div className="text-[10px] text-blue-200/80 mb-2">Check our documentation</div>
              <button
                onClick={onOpenHelp}
                className="flex items-center gap-1.5 text-[11px] font-bold text-blue-300 hover:text-white transition"
              >
                <span>View Help</span>
                <ArrowRight size={12} />
              </button>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:text-rose-100 rounded-lg transition"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
