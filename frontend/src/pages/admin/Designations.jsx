import React, { useState, useEffect } from 'react';
import { LuBriefcase, LuPlus, LuX, LuPen as LuEdit2, LuTrash2, LuFileSpreadsheet, LuCircleCheck as LuCheckCircle2, LuUpload } from 'react-icons/lu';
import {
  getDesignations,
  getDepartments,
  createDesignation,
  updateDesignation,
  deleteDesignation,
  bulkImportDesignations,
} from '../../services/admin/adminService';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import BulkImportModal from '../../components/common/BulkImportModal';

const Designations = () => {
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingDes, setEditingDes] = useState(null);
  const [formData, setFormData] = useState({ name: '', department_id: '', description: '' });
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const [desRes, deptRes] = await Promise.all([getDesignations(), getDepartments()]);
      if (desRes?.data) setDesignations(desRes.data);
      if (deptRes?.data) setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingDes(null);
    setFormData({ name: '', department_id: '', description: '' });
    setModalOpen(true);
  };

  const openEditModal = (des) => {
    setEditingDes(des);
    setFormData({
      name: des.name || '',
      department_id: des.department_id || '',
      description: des.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDes) {
        await updateDesignation(editingDes.id, formData);
        showToast(`Designation '${formData.name}' updated successfully!`);
      } else {
        await createDesignation(formData);
        showToast(`Designation '${formData.name}' created successfully!`);
      }
      setModalOpen(false);
      setEditingDes(null);
      setFormData({ name: '', department_id: '', description: '' });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (des) => {
    if (window.confirm(`Are you sure you want to delete designation "${des.name}"?`)) {
      try {
        await deleteDesignation(des.id);
        showToast(`Designation '${des.name}' deleted successfully!`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete designation.');
      }
    }
  };

  const exportDesignations = (format = 'xlsx') => {
    if (designations.length === 0) {
      alert('No designations to export');
      return;
    }

    const exportData = designations.map((d) => ({
      'Designation Title': d.name || '',
      'Associated Department': d.department || '',
      'Active Staff': d.employee_count || 0,
      'Status': d.status || 'Active',
      'Description': d.description || '',
    }));

    if (format === 'csv') {
      exportToCSV(exportData, 'Designations_List');
    } else {
      exportToExcel(exportData, 'Designations_List', 'Designations');
    }
    showToast(`Exported designations as ${format.toUpperCase()}`);
  };

  const handleBulkImport = async (parsedData) => {
    const res = await bulkImportDesignations(parsedData);
    showToast(`Imported ${res?.count || parsedData.length} designations successfully!`);
    fetchData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Designation & Job Roles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Define position hierarchies, role responsibilities, and department linkages.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => exportDesignations('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export designations to Excel (.xlsx)"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-500" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportDesignations('csv')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export designations to CSV"
          >
            <LuFileSpreadsheet size={15} className="text-[#00B8B0]" />
            <span>CSV</span>
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Bulk Import Designations from Excel or CSV"
          >
            <LuUpload size={15} />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <LuPlus size={16} /> Add Designation
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="app-card p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-[#24566B]">
              <th className="pb-3.5 font-semibold text-left">Designation Title</th>
              <th className="pb-3.5 font-semibold text-left">Associated Department</th>
              <th className="pb-3.5 font-semibold text-left">Description</th>
              <th className="pb-3.5 font-semibold text-center">Active Employees</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
              <th className="pb-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/60">
            {designations.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                  No designations found.
                </td>
              </tr>
            ) : (
              designations.map((des) => (
                <tr
                  key={des.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-[#082B40]/40 transition"
                >
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-2.5 font-bold text-slate-900 dark:text-white">
                      <div className="w-7 h-7 rounded-lg bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center shrink-0">
                        <LuBriefcase size={14} />
                      </div>
                      <span>{des.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle text-slate-700 dark:text-slate-300 font-medium">
                    {des.department}
                  </td>
                  <td className="py-3.5 align-middle text-slate-500 dark:text-slate-400 max-w-[240px] truncate">
                    {des.description || 'Standard job role'}
                  </td>
                  <td className="py-3.5 align-middle text-center font-extrabold text-slate-900 dark:text-white">
                    {des.employee_count} Staff
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      {des.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(des)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition cursor-pointer"
                        title="Edit Designation"
                      >
                        <LuEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(des)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                        title="Delete Designation"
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

      {/* Add / Edit Designation Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingDes ? `Edit Designation: ${editingDes.name}` : 'Add Designation'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Department
                </label>
                <select
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white cursor-pointer"
                  value={formData.department_id}
                  onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Role responsibilities..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#082B40] rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition cursor-pointer"
                >
                  {editingDes ? 'Update Designation' : 'Save Designation'}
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
        title="Designations & Roles"
        templateColumns={['name', 'department', 'description']}
        sampleData={[
          { name: 'Senior Software Engineer', department: 'Engineering', description: 'Leads backend development and architecture' },
          { name: 'Frontend Developer', department: 'Engineering', description: 'Builds responsive React interfaces' },
          { name: 'HR Specialist', department: 'Human Resources', description: 'Talent acquisition, relations and onboarding' },
          { name: 'Accounts Manager', department: 'Finance & Accounts', description: 'Financial forecasting, billing and taxes' },
        ]}
        onImport={handleBulkImport}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#00B8B0] text-white shadow-xl text-xs font-bold border border-teal-400">
          <LuCheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Designations;
