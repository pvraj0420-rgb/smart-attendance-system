import React, { useState, useEffect } from 'react';
import { Timer, Clock, Plus, Users, X, Edit2, Trash2, Download, CheckCircle2, FileSpreadsheet, Upload } from 'lucide-react';
import {
  getShifts,
  createShift,
  updateShift,
  deleteShift,
  bulkImportShifts,
} from '../../services/admin/adminService';
import { useAuth } from '../../context/AuthContext';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import BulkImportModal from '../../components/common/BulkImportModal';

const Shifts = () => {
  const { hasPermission } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Morning',
    start_time: '09:00:00',
    end_time: '18:00:00',
    grace_minutes: 15,
    half_day_time: '13:00:00',
    absent_cutoff_time: '10:00:00',
    status: 'ACTIVE',
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchShifts = async () => {
    try {
      const res = await getShifts();
      if (res?.data) setShifts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, []);

  const openCreateModal = () => {
    setEditingShift(null);
    setFormData({
      name: '',
      type: 'Morning',
      start_time: '09:00:00',
      end_time: '18:00:00',
      grace_minutes: 15,
      half_day_time: '13:00:00',
      absent_cutoff_time: '10:00:00',
      status: 'ACTIVE',
    });
    setModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingShift(s);
    setFormData({
      name: s.name || '',
      type: s.type || 'Morning',
      start_time: s.start_time || '09:00:00',
      end_time: s.end_time || '18:00:00',
      grace_minutes: s.grace_minutes !== undefined ? s.grace_minutes : 15,
      half_day_time: s.half_day_time || '13:00:00',
      absent_cutoff_time: s.absent_cutoff_time || '10:00:00',
      status: s.status || 'ACTIVE',
    });
    setModalOpen(true);
  };

  const handleToggleStatus = async (shift) => {
    const newStatus = shift.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateShift(shift.id, { status: newStatus });
      showToast(`Shift '${shift.name}' status set to ${newStatus}`);
      fetchShifts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update shift status');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingShift) {
        await updateShift(editingShift.id, formData);
        showToast(`Shift '${formData.name}' updated successfully!`);
      } else {
        await createShift(formData);
        showToast(`Shift '${formData.name}' created successfully!`);
      }
      setModalOpen(false);
      setEditingShift(null);
      fetchShifts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save shift');
    }
  };

  const handleDelete = async (shift) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete shift '${shift.name}'?\n\nTip: To deactivate this shift without deleting it, please set its status to 'Inactive' using the Edit button.`
      )
    ) {
      try {
        await deleteShift(shift.id);
        showToast(`Shift '${shift.name}' deleted successfully!`);
        fetchShifts();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete shift');
      }
    }
  };

  const exportShifts = (format = 'xlsx') => {
    if (shifts.length === 0) {
      alert('No shifts to export');
      return;
    }

    const exportData = shifts.map((s) => ({
      'Shift Name': s.name || '',
      'Type': s.type || '',
      'Start Time': s.start_time || '',
      'End Time': s.end_time || '',
      'Grace Period (Mins)': s.grace_minutes || 0,
      'Absent Cut-off': s.absent_cutoff_time || '',
      'Half Day Cut-off': s.half_day_time || '',
      'Assigned Employees': s.employee_count ?? s.assigned_employees ?? 0,
      'Status': s.status || 'ACTIVE',
    }));

    if (format === 'csv') {
      exportToCSV(exportData, 'Shift_Schedules');
    } else {
      exportToExcel(exportData, 'Shift_Schedules', 'Shifts');
    }
    showToast(`Exported shifts as ${format.toUpperCase()}`);
  };

  const handleBulkImport = async (parsedData) => {
    const res = await bulkImportShifts(parsedData);
    showToast(`Imported ${res?.count || parsedData.length} shifts successfully!`);
    fetchShifts();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Shift Management & Timings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Define shift schedules, grace periods before late marking, half-day cut-offs, and absent thresholds.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => exportShifts('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export shifts to Excel (.xlsx)"
          >
            <FileSpreadsheet size={15} className="text-emerald-500" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportShifts('csv')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export shifts to CSV"
          >
            <FileSpreadsheet size={15} className="text-[#00B8B0]" />
            <span>CSV</span>
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Bulk Import Shifts from Excel or CSV"
          >
            <Upload size={15} />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Plus size={16} /> Create Shift
          </button>
        </div>
      </div>

      {/* Shifts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {shifts.map((s) => (
          <div
            key={s.id}
            className={`app-card p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
              s.status === 'INACTIVE' ? 'opacity-85 border-dashed border-rose-300 dark:border-rose-900/50' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center font-bold">
                    <Timer size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {s.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-400">Type: {s.type}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(s)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                    s.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                      : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40'
                  }`}
                  title="Click to toggle Active / Inactive status"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span>{s.status === 'ACTIVE' ? 'Active' : 'Inactive'}</span>
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-[#082B40] border border-slate-100 dark:border-[#24566B] p-3 rounded-xl text-xs space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Shift Hours:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {s.start_time} - {s.end_time}
                  </span>
                </div>
                <div className="flex justify-between text-amber-600 dark:text-amber-400">
                  <span>Late Grace Period:</span>
                  <span className="font-extrabold">{s.grace_minutes} Mins</span>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-400">
                  <span>Absent Cut-Off:</span>
                  <span className="font-extrabold">{s.absent_cutoff_time || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Half-Day Cut-Off:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {s.half_day_time || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#24566B]/60 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                <Users size={14} className="text-[#00B8B0]" />
                <span>{s.employee_count ?? s.assigned_employees ?? 0} Employees Assigned</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(s)}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#00B8B0] hover:bg-[#00B8B0]/10 rounded-lg transition"
                  title="Edit Shift"
                >
                  <Edit2 size={13} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(s)}
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                  title="Permanently Delete Shift"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Shift Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => {
            setModalOpen(false);
            setEditingShift(null);
          }}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingShift ? 'Edit Shift Schedule' : 'Add Shift Schedule'}
              </h3>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setEditingShift(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Shift Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard Day Shift"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Shift Type
                </label>
                <select
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white font-medium"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Morning">Morning</option>
                  <option value="Evening">Evening</option>
                  <option value="Night">Night</option>
                  <option value="General">General</option>
                  <option value="Rotational">Rotational</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Shift Status (Active / Inactive)
                </label>
                <select
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white font-bold"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ACTIVE">Active (Available for employee assignment)</option>
                  <option value="INACTIVE">Inactive (Disabled / Paused without deleting)</option>
                </select>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'ACTIVE' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 cursor-pointer ${
                      formData.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-400 dark:border-emerald-700 shadow-xs ring-1 ring-emerald-400/30'
                        : 'bg-slate-50 dark:bg-[#082B40] text-slate-500 border-slate-200 dark:border-[#24566B] hover:border-slate-300'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Active</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'INACTIVE' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 cursor-pointer ${
                      formData.status === 'INACTIVE'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-400 dark:border-rose-700 shadow-xs ring-1 ring-rose-400/30'
                        : 'bg-slate-50 dark:bg-[#082B40] text-slate-500 border-slate-200 dark:border-[#24566B] hover:border-slate-300'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>Inactive</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  Active shifts can be assigned to employees. Inactive shifts are paused without deleting. This has no relationship with the Delete button.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="09:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="18:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Grace Mins (Late)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.grace_minutes}
                    onChange={(e) =>
                      setFormData({ ...formData, grace_minutes: parseInt(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Absent Cut-off
                  </label>
                  <input
                    type="text"
                    placeholder="10:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.absent_cutoff_time}
                    onChange={(e) =>
                      setFormData({ ...formData, absent_cutoff_time: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingShift(null);
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#082B40] rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition"
                >
                  {editingShift ? 'Update Shift' : 'Save Shift'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Shift Schedules & Timings"
        templateColumns={['name', 'type', 'start_time', 'end_time', 'grace_minutes', 'break_minutes']}
        sampleData={[
          {
            name: 'General Day Shift',
            type: 'Morning',
            start_time: '09:00:00',
            end_time: '18:00:00',
            grace_minutes: 15,
            break_minutes: 60,
          },
          {
            name: 'Early Morning Operations',
            type: 'Morning',
            start_time: '07:00:00',
            end_time: '16:00:00',
            grace_minutes: 10,
            break_minutes: 45,
          },
          {
            name: 'Afternoon Support Shift',
            type: 'Evening',
            start_time: '14:00:00',
            end_time: '23:00:00',
            grace_minutes: 15,
            break_minutes: 60,
          },
          {
            name: 'Night Owl Tech Support',
            type: 'Night',
            start_time: '22:00:00',
            end_time: '07:00:00',
            grace_minutes: 20,
            break_minutes: 60,
          },
        ]}
        onImport={handleBulkImport}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 dark:border-slate-200 text-xs font-semibold animate-fade-in">
          <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Shifts;
