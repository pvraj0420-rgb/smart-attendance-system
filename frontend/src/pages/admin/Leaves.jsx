import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, XCircle, Search, X } from 'lucide-react';
import { getLeaves, updateLeaveStatus, getLeaveTypes } from '../../services/admin/adminService';

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [rejectionModal, setRejectionModal] = useState({ open: false, id: null, reason: '' });

  const fetchLeaves = async () => {
    try {
      const [lRes, tRes] = await Promise.all([getLeaves(), getLeaveTypes()]);
      if (lRes?.data) setLeaves(lRes.data);
      if (tRes?.data) setLeaveTypes(tRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleApprove = async (id) => {
    try {
      await updateLeaveStatus(id, 'Approved');
      fetchLeaves();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async () => {
    try {
      await updateLeaveStatus(rejectionModal.id, 'Rejected', rejectionModal.reason);
      setRejectionModal({ open: false, id: null, reason: '' });
      fetchLeaves();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = leaves.filter((lv) => {
    const matchesSearch = `${lv.name} ${lv.department} ${lv.leaveType}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || lv.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'Pending':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Rejected':
        return 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Leave Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Review employee leave applications, approve time-off, and track organizational quotas.
        </p>
      </div>

      {/* Quota Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {leaveTypes.map((lt, idx) => {
          const colors = [
            'text-blue-600 dark:text-blue-400',
            'text-emerald-600 dark:text-emerald-400',
            'text-purple-600 dark:text-purple-400',
            'text-rose-600 dark:text-rose-400',
            'text-amber-600 dark:text-amber-400'
          ];
          const colorClass = colors[idx % colors.length];
          return (
            <div key={lt.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{lt.name}</div>
              <div className={`text-xl font-extrabold mt-1 ${colorClass}`}>
                {lt.default_days} Days / yr
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {['ALL', 'Pending', 'Approved', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={14} />
          </div>
          <input
            type="text"
            placeholder="Search by staff name or leave type..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Leaves Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Employee</th>
              <th className="pb-3.5 font-semibold text-left">Leave Type</th>
              <th className="pb-3.5 font-semibold text-center">Duration</th>
              <th className="pb-3.5 font-semibold text-center">Days</th>
              <th className="pb-3.5 font-semibold text-left">Reason</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
              <th className="pb-3.5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                  No leave requests found for the selected tab and filters.
                </td>
              </tr>
            ) : (
              filtered.map((lv) => (
                <tr key={lv.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={lv.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">{lv.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{lv.department}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle font-bold text-slate-800 dark:text-slate-200">{lv.leaveType}</td>
                  <td className="py-3.5 align-middle text-center text-slate-600 dark:text-slate-400 font-medium">
                    {lv.from} <span className="text-slate-400">to</span> {lv.to}
                  </td>
                  <td className="py-3.5 align-middle text-center font-extrabold text-slate-900 dark:text-white">{lv.total_days} day(s)</td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400 max-w-[200px] truncate">{lv.reason}</td>
                  <td className="py-3.5 align-middle text-center">
                    <span className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(lv.status)}`}>
                      {lv.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    {lv.status === 'Pending' ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleApprove(lv.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setRejectionModal({ open: true, id: lv.id, reason: '' })}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg font-bold text-[11px] transition"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Processed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Reject Modal */}
      {rejectionModal.open && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Reject Leave Request</h3>
              <button
                onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Reason for Rejection
              </label>
              <textarea
                rows={3}
                placeholder="Specify reason for audit logs..."
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                value={rejectionModal.reason}
                onChange={(e) => setRejectionModal({ ...rejectionModal, reason: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="px-3.5 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
