import React, { useState, useEffect, useContext } from 'react';
import { LuMapPin, LuPlus, LuUsers, LuX, LuSquarePen as LuEdit, LuTrash2, LuCrosshair, LuSearch, LuBuilding2, LuCircleCheck as LuCheckCircle2, LuCircleAlert as LuAlertCircle, LuNavigation, LuDownload, LuFileSpreadsheet, LuUpload } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';
import {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  bulkImportBranches,
} from '../../services/admin/adminService';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import BulkImportModal from '../../components/common/BulkImportModal';

const DEFAULT_FORM = {
  name: '',
  code: '',
  address: '',
  city: '',
  latitude: 23.022505,
  longitude: 72.5713621,
  geofence_radius: 250,
  status: 'ACTIVE',
};

const Branches = () => {
  const { hasPermission } = useContext(AuthContext);

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [detectingGps, setDetectingGps] = useState(false);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await getBranches();
      if (res?.data) setBranches(res.data);
    } catch (err) {
      console.error('Failed to load branches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // Open modal in create mode
  const handleOpenCreate = () => {
    setEditingBranch(null);
    setFormData({
      ...DEFAULT_FORM,
      code: `BR-00${branches.length + 1}`,
    });
    setMessage({ text: '', type: '' });
    setModalOpen(true);
  };

  // Open modal in edit mode
  const handleOpenEdit = (branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name || '',
      code: branch.code || '',
      address: branch.address || '',
      city: branch.city || '',
      latitude: branch.latitude !== null && branch.latitude !== undefined ? branch.latitude : 23.022505,
      longitude: branch.longitude !== null && branch.longitude !== undefined ? branch.longitude : 72.5713621,
      geofence_radius: branch.geofence_radius || 250,
      status: branch.status || 'ACTIVE',
    });
    setMessage({ text: '', type: '' });
    setModalOpen(true);
  };

  // Detect GPS coordinates via browser Geolocation API
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: parseFloat(position.coords.latitude.toFixed(7)),
          longitude: parseFloat(position.coords.longitude.toFixed(7)),
        }));
        setDetectingGps(false);
      },
      (error) => {
        alert(`Failed to detect GPS location: ${error.message}`);
        setDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Handle Form Submission (Create or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.address.trim()) {
      setMessage({ text: 'Branch name and address are required.', type: 'error' });
      return;
    }

    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      if (editingBranch) {
        // Edit mode
        const res = await updateBranch(editingBranch.id, formData);
        setMessage({
          text: res?.message || `Branch '${formData.name}' updated successfully!`,
          type: 'success',
        });
      } else {
        // Create mode
        const res = await createBranch(formData);
        setMessage({
          text: res?.message || `Branch '${formData.name}' created successfully!`,
          type: 'success',
        });
      }

      setModalOpen(false);
      setEditingBranch(null);
      setFormData(DEFAULT_FORM);
      fetchBranches();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to save branch.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete / Deactivate Branch
  const handleDelete = async (branch) => {
    const confirmMsg =
      branch.employee_count > 0
        ? `Branch '${branch.name}' has ${branch.employee_count} assigned staff. Deleting will deactivate it. Proceed?`
        : `Are you sure you want to delete branch '${branch.name}'?`;

    if (!window.confirm(confirmMsg)) return;

    setDeletingId(branch.id);
    try {
      const res = await deleteBranch(branch.id);
      setMessage({
        text: res?.message || `Branch '${branch.name}' deleted successfully.`,
        type: 'success',
      });
      fetchBranches();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to delete branch.',
        type: 'error',
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Filter branches
  const filteredBranches = branches.filter((b) => {
    const matchesSearch =
      b.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || (b.status || 'ACTIVE') === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const exportBranches = (format = 'xlsx') => {
    if (branches.length === 0) {
      alert('No branches to export');
      return;
    }
    const exportData = branches.map((b) => ({
      'Branch Code': b.code || '',
      'Branch Name': b.name || '',
      'City': b.city || '',
      'Address': b.address || '',
      'Latitude': b.latitude || '',
      'Longitude': b.longitude || '',
      'Geofence Radius (m)': b.geofence_radius || 250,
      'Assigned Staff': b.employee_count || 0,
      'Status': b.status || 'ACTIVE',
    }));

    if (format === 'csv') {
      exportToCSV(exportData, 'Branches_Directory');
    } else {
      exportToExcel(exportData, 'Branches_Directory', 'Branches');
    }
    setMessage({ text: `Exported branches as ${format.toUpperCase()}`, type: 'success' });
  };

  const handleBulkImport = async (parsedData) => {
    const res = await bulkImportBranches(parsedData);
    setMessage({ text: `Imported ${res?.count || parsedData.length} branches successfully!`, type: 'success' });
    fetchBranches();
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert Message */}
      {message.text && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between text-xs font-bold border transition-all ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {message.type === 'success' ? (
              <LuCheckCircle2 size={18} className="text-emerald-500 shrink-0" />
            ) : (
              <LuAlertCircle size={18} className="text-rose-500 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            onClick={() => setMessage({ text: '', type: '' })}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition"
          >
            <LuX size={15} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Branch & GPS Geofence Locations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
            Configure multi-office campuses, GPS coordinates, and perimeter geofence radius for
            punch validation.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => exportBranches('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export branches to Excel (.xlsx)"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-500" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportBranches('csv')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export branches to CSV"
          >
            <LuFileSpreadsheet size={15} className="text-[#00B8B0]" />
            <span>CSV</span>
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Bulk Import Branches from Excel or CSV"
          >
            <LuUpload size={15} />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/25 hover:shadow-lg transition-all cursor-pointer active:scale-95"
          >
            <LuPlus size={16} /> Add Office Branch
          </button>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <LuSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search branches by name, city, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-medium"
          />
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#061B2C] p-1 border border-slate-200 dark:border-[#24566B] self-start sm:self-auto">
          {['ALL', 'ACTIVE', 'INACTIVE'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-white dark:bg-[#082B40] text-slate-900 dark:text-white shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Branches Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs font-bold text-[#00B8B0]">
          Loading office branches...
        </div>
      ) : filteredBranches.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] space-y-3">
          <LuBuilding2 size={36} className="mx-auto text-slate-400" />
          <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No office branches found
          </div>
          <p className="text-xs text-slate-400">
            {searchQuery
              ? 'Try adjusting your search criteria.'
              : 'Click "Add Office Branch" above to register your first corporate campus.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBranches.map((b) => (
            <div
              key={b.id}
              className="app-card p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-[#24566B] bg-white dark:bg-[#082B40]"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center font-bold border border-[#00B8B0]/20 shadow-xs">
                      <LuMapPin size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                        {b.name}
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Code: {b.code}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      b.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-medium">
                  {b.address}
                  {b.city ? `, ${b.city}` : ''}
                </p>

                {/* Geofence specs */}
                <div className="bg-slate-50 dark:bg-[#061B2C] border border-slate-100 dark:border-[#24566B] p-3.5 rounded-2xl text-xs space-y-1.5 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">GPS Latitude:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {b.latitude}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">GPS Longitude:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {b.longitude}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#00B8B0] font-bold">
                    <span>Geofence Perimeter:</span>
                    <span className="font-extrabold">{b.geofence_radius}m Radius</span>
                  </div>
                </div>
              </div>

              {/* Card Footer: Employee Count + Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#24566B]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                  <LuUsers size={14} className="text-[#00B8B0]" />
                  <span>{b.employee_count} Assigned Staff</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(b)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#00B8B0] hover:bg-[#00B8B0]/10 rounded-lg transition cursor-pointer"
                    title="Edit Branch Information"
                  >
                    <LuEdit size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(b)}
                    disabled={deletingId === b.id}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-rose-500 hover:bg-rose-500/10 rounded-lg transition cursor-pointer disabled:opacity-50"
                    title="Delete or Deactivate Branch"
                  >
                    <LuTrash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Branch Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#082B40] rounded-3xl p-6 w-full max-w-md shadow-2xl relative border border-slate-200 dark:border-[#24566B] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#00B8B0]/10 text-[#00B8B0]">
                  <LuBuilding2 size={18} />
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {editingBranch ? `Edit Branch: ${editingBranch.name}` : 'Add Office Branch'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#061B2C] transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Headquarters Campus"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-semibold"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Branch Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BR-HQ01"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-semibold"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Physical Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tech Park, Tower A, Silicon City"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-semibold"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ahmedabad, Mumbai"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-semibold"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Operational Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-bold"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              {/* GPS Coordinates & Auto-Detect Button */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <LuNavigation size={14} className="text-[#00B8B0]" />
                    GPS Coordinates
                  </span>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingGps}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#00B8B0] hover:bg-[#00B8B0]/10 rounded-lg transition border border-[#00B8B0]/30 cursor-pointer disabled:opacity-50"
                  >
                    <LuCrosshair size={12} className={detectingGps ? 'animate-spin' : ''} />
                    <span>{detectingGps ? 'Detecting...' : 'Detect GPS'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      className="w-full px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-bold"
                      value={formData.latitude}
                      onChange={(e) =>
                        setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      className="w-full px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:border-[#00B8B0] text-slate-900 dark:text-white font-bold"
                      value={formData.longitude}
                      onChange={(e) =>
                        setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Geofence Perimeter Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Geofence Radius</span>
                  <span className="text-[#00B8B0] font-black">{formData.geofence_radius} meters</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1500"
                  step="50"
                  value={formData.geofence_radius}
                  onChange={(e) =>
                    setFormData({ ...formData, geofence_radius: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[#00B8B0] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-0.5">
                  <span>50m (Strict)</span>
                  <span>500m (Standard)</span>
                  <span>1500m (Large Campus)</span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-black bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white rounded-xl shadow-md shadow-[#00B8B0]/25 hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? 'Saving...'
                    : editingBranch
                    ? 'Update Branch'
                    : 'Save Branch'}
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
        title="Office Branches & Locations"
        templateColumns={['name', 'code', 'city', 'address', 'latitude', 'longitude', 'geofence_radius']}
        sampleData={[
          {
            name: 'Headquarters Campus',
            code: 'BR-HQ01',
            city: 'Ahmedabad',
            address: 'SG Highway, Bodakdev',
            latitude: 23.022505,
            longitude: 72.571362,
            geofence_radius: 300,
          },
          {
            name: 'Tech Development Center',
            code: 'BR-BLR01',
            city: 'Bengaluru',
            address: 'Whitefield Main Road, EPIP Zone',
            latitude: 12.971599,
            longitude: 77.594566,
            geofence_radius: 250,
          },
          {
            name: 'Regional Operations Hub',
            code: 'BR-MUM01',
            city: 'Mumbai',
            address: 'Bandra Kurla Complex, Bandra East',
            latitude: 19.07609,
            longitude: 72.877426,
            geofence_radius: 200,
          },
        ]}
        onImport={handleBulkImport}
      />
    </div>
  );
};

export default Branches;
