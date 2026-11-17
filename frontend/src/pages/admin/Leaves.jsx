import React, { useState, useEffect } from 'react';
import { LuCalendar, LuCircleCheck as LuCheckCircle2, LuCircleX as LuXCircle, LuSearch, LuX, LuDownload } from 'react-icons/lu';
import { getLeaves, updateLeaveStatus, getLeaveTypes } from '../../services/admin/adminService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/dateUtils';

const Leaves = () => {
  const { hasPermission } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [rejectionModal, setRejectionModal] = useState({ open: false, id: null, reason: '' });
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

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
      showToast('Leave request approved successfully!');
      fetchLeaves();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to approve leave');
    }
  };

  const handleReject = async () => {
    try {
      await updateLeaveStatus(rejectionModal.id, 'Rejected', rejectionModal.reason);
      setRejectionModal({ open: false, id: null, reason: '' });
      showToast('Leave request rejected.');
      fetchLeaves();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to reject leave');
    }
  };

  const exportLeavesCSV = () => {
    if (leaves.length === 0) {
      alert('No leave records to export');
      return;
    }

    const headers = [
      'Employee Name',
      'Department',
      'Leave Type',
      'From Date',
      'To Date',
      'Total Days',
      'Reason',
      'Status',
    ];

    const rows = leaves.map((lv) => [
      `"${lv.name || ''}"`,
      `"${lv.department || ''}"`,
      `"${lv.leaveType || ''}"`,
      `"${formatDate(lv.from)}"`,
      `"${formatDate(lv.to)}"`,
      lv.total_days || 1,
      `"${(lv.reason || '').replace(/"/g, '""')}"`,
      `"${lv.status || 'Pending'}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Leave_Applications_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloaded Leave_Applications.csv');
  };

  const filtered = leaves.filter((lv) => {
    const matchesSearch = `${lv.name} ${lv.department} ${lv.leaveType}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || lv.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
      case 'Pending':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-600 border border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Leave Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A9C4D5] mt-0.5">
            Review, approve, and audit paid and unpaid leave applications across company departments.
          </p>
        </div>
        <button
          onClick={exportLeavesCSV}
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
        >
          <LuDownload size={16} className="text-emerald-500" />
          <span>Export Leaves</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="app-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['ALL', 'Pending', 'Approved', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-[#00B8B0] text-white shadow-md shadow-[#00B8B0]/20'
                  : 'bg-slate-100 dark:bg-[#061B2C] text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-[#6A8EAA]">
            <LuSearch size={14} />
          </div>
          <input
            type="text"
            placeholder="Search by staff name or leave type..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Leaves Table */}
      <div className="app-card p-5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-[#A9C4D5] font-semibold border-b border-slate-100 dark:border-[#24566B]/50">
              <th className="pb-3.5 font-bold text-left">Employee</th>
              <th className="pb-3.5 font-bold text-left">Leave Type</th>
              <th className="pb-3.5 font-bold text-center">Duration</th>
              <th className="pb-3.5 font-bold text-center">Days</th>
              <th className="pb-3.5 font-bold text-left">Reason</th>
              <th className="pb-3.5 font-bold text-center">Status</th>
              <th className="pb-3.5 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/30">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                  No leave requests found for the selected tab and filters.
                </td>
              </tr>
            ) : (
              filtered.map((lv) => (
                <tr
                  key={lv.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-[#061B2C]/50 transition"
                >
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          lv.avatar ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(lv.name || 'Staff')}&background=082B40&color=19D8E5`
                        }
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/30 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">
                          {lv.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-[#A9C4D5]">
                          {lv.department}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle font-bold text-slate-800 dark:text-slate-200">
                    {lv.leaveType}
                  </td>
                  <td className="py-3.5 align-middle text-center text-slate-600 dark:text-[#A9C4D5] font-medium">
                    {formatDate(lv.from)} <span className="text-slate-400 dark:text-[#6A8EAA]">to</span> {formatDate(lv.to)}
                  </td>
                  <td className="py-3.5 align-middle text-center font-extrabold text-slate-900 dark:text-white">
                    {lv.total_days} day(s)
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-[#A9C4D5] max-w-[200px] truncate">
                    {lv.reason}
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md ${getStatusBadge(lv.status)}`}
                    >
                      {lv.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    {lv.status === 'Pending' ? (
                      <div className="flex items-center justify-end gap-1.5">
                        {hasPermission('leave.approve') && (
                          <button
                            onClick={() => handleApprove(lv.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition"
                          >
                            Approve
                          </button>
                        )}
                        {hasPermission('leave.reject') && (
                          <button
                            onClick={() => setRejectionModal({ open: true, id: lv.id, reason: '' })}
                            className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/30 rounded-lg font-bold text-[11px] transition"
                          >
                            Reject
                          </button>
                        )}
                        {!hasPermission('leave.approve') && !hasPermission('leave.reject') && (
                          <span className="text-xs text-slate-400 font-medium">Pending Review</span>
                        )}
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
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
        >
          <div
            className="app-card p-6 w-full max-w-sm shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Reject Leave Request
              </h3>
              <button
                onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Reason for Rejection
              </label>
              <textarea
                rows={3}
                placeholder="Specify reason for audit logs..."
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                value={rejectionModal.reason}
                onChange={(e) => setRejectionModal({ ...rejectionModal, reason: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
              <button
                type="button"
                onClick={() => setRejectionModal({ open: false, id: null, reason: '' })}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition"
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

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 dark:border-slate-200 text-xs font-semibold animate-fade-in">
          <LuCheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Leaves;
