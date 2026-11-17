import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuSearch, LuUsers, LuBuilding2, LuGitBranch, LuCalendar, LuDollarSign, LuClock, LuX, LuArrowRight } from 'react-icons/lu';
import { getEmployees, getDepartments, getBranches } from '../services/admin/adminService';

const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        try {
          const [empRes, deptRes, branchRes] = await Promise.all([
            getEmployees(),
            getDepartments(),
            getBranches(),
          ]);
          if (empRes?.data) setEmployees(empRes.data);
          if (deptRes?.data) setDepartments(deptRes.data);
          if (branchRes?.data) setBranches(branchRes.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredEmployees = q
    ? employees
        .filter(
          (e) =>
            e.name?.toLowerCase().includes(q) ||
            e.employee_code?.toLowerCase().includes(q) ||
            e.email?.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : employees.slice(0, 3);

  const filteredDepartments = q
    ? departments
        .filter((d) => d.name?.toLowerCase().includes(q) || d.code?.toLowerCase().includes(q))
        .slice(0, 3)
    : departments.slice(0, 2);

  const filteredBranches = q
    ? branches
        .filter((b) => b.name?.toLowerCase().includes(q) || b.city?.toLowerCase().includes(q))
        .slice(0, 3)
    : branches.slice(0, 2);

  const quickNav = [
    {
      title: 'Live Attendance Monitor',
      path: '/admin/attendance',
      icon: LuClock,
      desc: 'Real-time punches & QR generator',
    },
    {
      title: 'Leave Approvals Queue',
      path: '/admin/leaves',
      icon: LuCalendar,
      desc: 'Review staff time-off requests',
    },
    {
      title: 'Monthly Payroll Engine',
      path: '/admin/payroll',
      icon: LuDollarSign,
      desc: 'Generate salaries & payslips',
    },
  ];

  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <LuSearch size={20} className="text-blue-600 dark:text-blue-400 shrink-0 mr-3" />
          <input
            type="text"
            autoFocus
            placeholder="Search employees, departments, branches, payroll, logs..."
            className="w-full text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg ml-2"
          >
            <LuX size={18} />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4 text-xs">
          {/* Quick Navigation */}
          {!query && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
                Quick Shortcuts
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {quickNav.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      onClick={() => handleNavigate(item.path)}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-100 dark:border-slate-800/60 hover:border-blue-200 cursor-pointer transition flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon size={16} className="text-blue-600 dark:text-blue-400" />
                        <span className="font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Employees Results */}
          {filteredEmployees.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1.5">
                <LuUsers size={12} />
                <span>Employees ({filteredEmployees.length})</span>
              </div>
              <div className="space-y-1">
                {filteredEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    onClick={() => handleNavigate('/admin/employees')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={emp.avatar}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white mr-2">
                          {emp.name}
                        </span>
                        <span className="text-[10px] text-blue-600 font-extrabold">
                          {emp.employee_code}
                        </span>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {emp.department} • {emp.designation}
                        </div>
                      </div>
                    </div>
                    <LuArrowRight size={14} className="text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Departments */}
          {filteredDepartments.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1.5">
                <LuBuilding2 size={12} />
                <span>Departments ({filteredDepartments.length})</span>
              </div>
              <div className="space-y-1">
                {filteredDepartments.map((dept) => (
                  <div
                    key={dept.id}
                    onClick={() => handleNavigate('/admin/departments')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2">
                      <LuBuilding2 size={15} className="text-blue-600 dark:text-blue-400" />
                      <span className="font-bold text-slate-900 dark:text-white">{dept.name}</span>
                      <span className="text-[10px] text-slate-400">({dept.code})</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {dept.employee_count || 0} Staff
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Branches */}
          {filteredBranches.length > 0 && (
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1.5">
                <LuGitBranch size={12} />
                <span>Office Branches ({filteredBranches.length})</span>
              </div>
              <div className="space-y-1">
                {filteredBranches.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => handleNavigate('/admin/branches')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2">
                      <LuGitBranch size={15} className="text-emerald-600 dark:text-emerald-400" />
                      <span className="font-bold text-slate-900 dark:text-white">{b.name}</span>
                      <span className="text-[10px] text-slate-500">{b.city}</span>
                    </div>
                    <span className="text-[10px] text-blue-600 font-bold">
                      {b.geofence_radius}m Geofence
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Navigate with mouse or keyboard</span>
          <span className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[10px] font-mono">
            ESC to close
          </span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
