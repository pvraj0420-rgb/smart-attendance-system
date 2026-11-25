import React, { useState, useEffect } from 'react';
import { LuClock, LuQrCode, LuMapPin, LuRadio, LuSearch, LuPlus, LuZap, LuCircleCheck as LuCheckCircle2, LuX, LuDownload, LuCopy, LuPen as LuEdit2, LuTrash2, LuCloudUpload as LuUploadCloud, LuFileSpreadsheet } from 'react-icons/lu';
import {
  getAttendance,
  getQRCodeToken,
  triggerScheduler,
  updateAttendance,
  deleteAttendance,
  bulkImportAttendance,
} from '../../services/admin/adminService';
import ManualPunchModal from '../../components/ManualPunchModal';
import BulkImportModal from '../../components/common/BulkImportModal';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import { formatDate } from '../../utils/dateUtils';

const Attendance = () => {
  const [attendances, setAttendances] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [schedulerMsg, setSchedulerMsg] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // Edit State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [editForm, setEditForm] = useState({
    check_in: '',
    check_out: '',
    status: 'Present',
    working_hours: '',
    remarks: '',
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchAttendanceRecords = async () => {
    try {
      const res = await getAttendance({ date });
      if (res?.data) {
        setAttendances(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    }
  };

  useEffect(() => {
    fetchAttendanceRecords();
  }, [date]);

  const handleGenerateQR = async () => {
    try {
      const res = await getQRCodeToken(1);
      if (res?.data) {
        setQrData(res.data);
        setQrModalOpen(true);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate QR Code token');
    }
  };

  const handleTriggerScheduler = async (type) => {
    try {
      const res = await triggerScheduler(type);
      setSchedulerMsg(res?.message || 'Scheduler executed successfully');
      fetchAttendanceRecords();
      setTimeout(() => setSchedulerMsg(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (att) => {
    setEditingAttendance(att);
    setEditForm({
      check_in: att.check_in === '--' ? '' : att.check_in || '',
      check_out: att.check_out === '--' ? '' : att.check_out || '',
      status: att.status || 'Present',
      working_hours: att.working_hours === '--' ? '' : att.working_hours || '',
      remarks: att.remarks || '',
    });
    setEditModalOpen(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingAttendance) return;
    try {
      await updateAttendance(editingAttendance.id, editForm);
      showToast(`Attendance for ${editingAttendance.employee_name} updated successfully!`);
      setEditModalOpen(false);
      setEditingAttendance(null);
      fetchAttendanceRecords();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update attendance');
    }
  };

  const handleDelete = async (att) => {
    if (
      window.confirm(
        `Are you sure you want to delete attendance record for ${att.employee_name} on ${att.date}?`
      )
    ) {
      try {
        await deleteAttendance(att.id);
        showToast(`Attendance record deleted successfully!`);
        fetchAttendanceRecords();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete attendance record');
      }
    }
  };

  const exportAttendance = (format = 'xlsx') => {
    if (attendances.length === 0) {
      alert('No attendance records to export for this date');
      return;
    }

    const data = attendances.map((att) => ({
      'Date': formatDate(att.date || att.attendance_date),
      'Employee Code': att.employee_code || '',
      'Employee Name': att.employee_name || '',
      'Department': att.department || '',
      'Check In': att.check_in || '',
      'Check Out': att.check_out || '',
      'Working Hours': att.working_hours || '',
      'Overtime Hours': att.overtime_hours || 0,
      'Method': att.attendance_method || '',
      'Status': att.status || '',
      'Remarks': att.remarks || '',
    }));

    if (format === 'csv') {
      exportToCSV(data, `Attendance_Report_${date}.csv`);
      showToast(`Downloaded Attendance_Report_${date}.csv`);
    } else {
      exportToExcel(data, `Attendance_Report_${date}.xlsx`, 'Attendance');
      showToast(`Downloaded Attendance_Report_${date}.xlsx`);
    }
  };

  const handleBulkImport = async (records) => {
    try {
      if (!Array.isArray(records) || records.length === 0) {
        alert('No valid attendance records to import.');
        return;
      }

      const res = await bulkImportAttendance(records);
      showToast(res?.message || `Successfully imported ${records.length} attendance records!`);
      setImportModalOpen(false);
      fetchAttendanceRecords();
    } catch (err) {
      console.error('Import error:', err);
      alert(err?.response?.data?.message || 'Failed to import attendance records');
    }
  };

  const filtered = attendances.filter((att) => {
    const matchesSearch = `${att.employee_name} ${att.employee_code} ${att.department}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || att.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const statuses = ['ALL', 'Present', 'Late', 'Absent', 'Work From Home', 'Half Day'];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'Late':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'Absent':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-[#00B8B0]/10 text-[#00B8B0] dark:text-[#19D8E5] border-[#00B8B0]/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Live Attendance Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A9C4D5] mt-0.5">
            Monitor real-time clock-ins, GPS Geofencing punches, dynamic QR tokens, and scheduler rules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportAttendance('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition cursor-pointer"
            title="Download Excel (.xlsx) Attendance Report"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-500" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => exportAttendance('csv')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-blue-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition cursor-pointer"
            title="Download CSV (.csv) Attendance Report"
          >
            <LuDownload size={15} className="text-blue-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition cursor-pointer"
            title="Upload Excel or CSV file"
          >
            <LuUploadCloud size={15} className="text-[#00B8B0]" />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={handleGenerateQR}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition cursor-pointer"
          >
            <LuQrCode size={15} className="text-[#00B8B0]" />
            <span>Generate QR</span>
          </button>
          <button
            onClick={() => setManualModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition-all active:scale-95 cursor-pointer"
          >
            <LuPlus size={15} />
            <span>Record Attendance</span>
          </button>
        </div>
      </div>

      {/* Scheduler Quick Triggers Banner */}
      <div className="bg-gradient-to-r from-[#00B8B0]/15 via-[#19D8E5]/5 to-transparent border border-[#00B8B0]/30 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00B8B0] text-[#061B2C] flex items-center justify-center shrink-0 shadow-md font-bold">
            <LuZap size={20} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Automation Scheduler Engine
            </div>
            <div className="text-xs text-slate-500 dark:text-[#A9C4D5]">
              Auto Late Marking (09:15 AM) • Absent Cut-Off (10:00 AM) • Overtime Calculation (06:00 PM)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleTriggerScheduler('late')}
            className="px-3 py-1.5 app-card text-slate-700 dark:text-[#F8FAFC] hover:border-[#00B8B0] rounded-lg text-xs font-bold transition"
          >
            Check Late Arrivals
          </button>
          <button
            onClick={() => handleTriggerScheduler('cutoff')}
            className="px-3 py-1.5 app-card text-slate-700 dark:text-[#F8FAFC] hover:border-[#00B8B0] rounded-lg text-xs font-bold transition"
          >
            Cut-Off Absent Rule
          </button>
          <button
            onClick={() => handleTriggerScheduler('hours')}
            className="px-3 py-1.5 app-card text-slate-700 dark:text-[#F8FAFC] hover:border-[#00B8B0] rounded-lg text-xs font-bold transition"
          >
            Calculate Overtime
          </button>
        </div>
      </div>

      {schedulerMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-pop-in">
          <LuCheckCircle2 size={16} /> {schedulerMsg}
        </div>
      )}

      {/* Filter & Date Tabs */}
      <div className="app-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                filterStatus === st
                  ? 'bg-[#00B8B0] text-white shadow-md shadow-[#00B8B0]/20'
                  : 'bg-slate-100 dark:bg-[#061B2C] text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-56">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-[#6A8EAA]">
              <LuSearch size={14} />
            </div>
            <input
              type="text"
              placeholder="Search staff..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <input
            type="date"
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white font-medium"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div className="app-card p-5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-[#A9C4D5] font-semibold border-b border-slate-100 dark:border-[#24566B]/50">
              <th className="pb-3.5 font-bold text-left">Employee</th>
              <th className="pb-3.5 font-bold text-left">Date</th>
              <th className="pb-3.5 font-bold text-left">Check In</th>
              <th className="pb-3.5 font-bold text-left">Check Out</th>
              <th className="pb-3.5 font-bold text-left">Working Hours</th>
              <th className="pb-3.5 font-bold text-center">Overtime</th>
              <th className="pb-3.5 font-bold text-center">Method</th>
              <th className="pb-3.5 font-bold text-center">Status</th>
              <th className="pb-3.5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/30">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400 font-medium">
                  No attendance records found for the selected date and filters.
                </td>
              </tr>
            ) : (
              filtered.map((att) => (
                <tr
                  key={att.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-[#061B2C]/50 transition"
                >
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          att.avatar ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(att.employee_name || 'Staff')}&background=082B40&color=19D8E5`
                        }
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-[#00B8B0]/30 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">
                          {att.employee_name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-[#A9C4D5]">
                          {att.employee_code} • {att.department}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-300 font-medium">
                    {formatDate(att.date || att.attendance_date)}
                  </td>
                  <td className="py-3.5 align-middle text-slate-900 dark:text-white font-extrabold">
                    {att.check_in || '--'}
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-300">
                    {att.check_out || '--'}
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-300 font-medium">
                    {att.working_hours || '--'}
                  </td>
                  <td className="py-3.5 align-middle text-center font-bold text-emerald-600 dark:text-emerald-400">
                    {att.overtime_hours > 0 ? `+${att.overtime_hours}h` : '--'}
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className="inline-flex items-center justify-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-[#061B2C] border dark:border-[#24566B]/50 text-slate-600 dark:text-slate-300"
                      title={att.policy_applied ? `Policy: ${att.policy_applied} ${att.distance_from_office !== null && att.distance_from_office !== undefined ? `(${att.distance_from_office}m from office)` : ''}` : undefined}
                    >
                      {String(att.attendance_method).toUpperCase() === 'GPS' ? (
                        <LuMapPin size={11} className="text-[#00B8B0]" />
                      ) : String(att.attendance_method).toUpperCase() === 'QR_CODE' ? (
                        <LuQrCode size={11} className="text-emerald-500" />
                      ) : (
                        <LuRadio size={11} className="text-[#19D8E5]" />
                      )}
                      {att.attendance_method}
                    </span>
                    {att.policy_applied && (
                      <div className="text-[9px] text-[#00B8B0] font-medium mt-0.5 max-w-[130px] truncate mx-auto" title={att.policy_applied}>
                        {att.policy_applied}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getStatusBadge(att.status)}`}
                    >
                      {att.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(att)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition"
                        title="Edit Punch Record"
                      >
                        <LuEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(att)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                        title="Delete Attendance Record"
                      >
                        <LuTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Attendance Record Modal */}
      {editModalOpen && editingAttendance && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => {
            setEditModalOpen(false);
            setEditingAttendance(null);
          }}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Edit Attendance Record
                </h3>
                <p className="text-xs text-slate-400">
                  {editingAttendance.employee_name} ({editingAttendance.employee_code}) -{' '}
                  {formatDate(editingAttendance.date || editingAttendance.attendance_date)}
                </p>
              </div>
              <button
                onClick={() => {
                  setEditModalOpen(false);
                  setEditingAttendance(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Check-In Time
                  </label>
                  <input
                    type="text"
                    placeholder="09:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                    value={editForm.check_in}
                    onChange={(e) => setEditForm({ ...editForm, check_in: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Check-Out Time
                  </label>
                  <input
                    type="text"
                    placeholder="18:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                    value={editForm.check_out}
                    onChange={(e) => setEditForm({ ...editForm, check_out: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Status
                </label>
                <select
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white font-medium"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Work From Home">Work From Home</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Working Hours
                </label>
                <input
                  type="text"
                  placeholder="e.g. 08:30:00"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  value={editForm.working_hours}
                  onChange={(e) => setEditForm({ ...editForm, working_hours: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Remarks / Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="Administrative manual correction"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  value={editForm.remarks}
                  onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
                <button
                  type="button"
                  onClick={() => {
                    setEditModalOpen(false);
                    setEditingAttendance(null);
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic QR Code Modal */}
      {qrModalOpen && qrData && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="app-card p-6 w-full max-w-sm shadow-2xl relative animate-pop-in text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Office QR Code
              </h3>
              <button
                onClick={() => setQrModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <div className="py-4">
              <p className="text-xs text-slate-500 dark:text-[#A9C4D5] mb-4">
                Display this dynamic QR on office tablet/kiosk screen. Refreshes periodically for
                anti-spoofing security.
              </p>
              <img
                src={qrData.qrDataUrl}
                alt="Office QR Code"
                className="w-48 h-48 mx-auto border-4 border-[#00B8B0]/30 rounded-2xl shadow-sm bg-white p-2"
              />
              <div className="mt-3 text-xs text-emerald-500 font-bold">
                ● Active Token (Valid for 5 mins)
              </div>

              <div className="flex items-center justify-center gap-2 mt-3.5">
                <button
                  type="button"
                  onClick={() => {
                    if (qrData.token) {
                      navigator.clipboard.writeText(qrData.token);
                      showToast('QR token copied to clipboard!');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 text-[#00B8B0] flex items-center gap-1.5 transition"
                  title="Copy QR token string"
                >
                  <LuCopy size={13} />
                  <span>Copy Token</span>
                </button>
                {qrData.qrDataUrl && (
                  <a
                    href={qrData.qrDataUrl}
                    download="office-attendance-qr.png"
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
                    title="Download QR code image"
                  >
                    <LuDownload size={13} />
                    <span>Download PNG</span>
                  </a>
                )}
              </div>
            </div>

            <button
              onClick={() => setQrModalOpen(false)}
              className="w-full py-2.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition active:scale-95"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Manual Punch Modal */}
      <ManualPunchModal
        isOpen={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        employees={attendances.map((a) => ({
          id: a.employee_id,
          name: a.employee_name,
          employee_code: a.employee_code,
        }))}
        onSaveSuccess={fetchAttendanceRecords}
      />

      {/* Bulk Import Attendance Modal Supporting Excel and CSV */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleBulkImport}
        title="Bulk Import Attendance Records"
        description="Upload an Excel (.xlsx, .xls) or CSV file with employee attendance punch data."
        columns={['employee_code', 'attendance_date', 'check_in', 'check_out', 'status', 'remarks']}
        sampleData={[
          {
            employee_code: 'EMP-1001',
            attendance_date: new Date().toISOString().split('T')[0],
            check_in: '09:00:00 AM',
            check_out: '06:00:00 PM',
            status: 'Present',
            remarks: 'On time',
          },
          {
            employee_code: 'EMP-1002',
            attendance_date: new Date().toISOString().split('T')[0],
            check_in: '09:25:00 AM',
            check_out: '06:30:00 PM',
            status: 'Late',
            remarks: 'Traffic delay',
          },
        ]}
        baseFileName="Attendance"
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 dark:border-slate-200 text-xs font-semibold animate-fade-in">
          <LuCheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Attendance;
