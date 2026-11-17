import React, { useState, useEffect } from 'react';
import { LuBuilding2, LuPlus, LuUsers, LuSearch, LuX, LuPen as LuEdit2, LuTrash2, LuFileSpreadsheet, LuCircleCheck as LuCheckCircle2, LuUserPlus, LuUserMinus, LuMail, LuPhone, LuBriefcase, LuMapPin, LuClock, LuArrowRight, LuShield, LuCircleAlert as LuAlertCircle, LuRefreshCw, LuUpload } from 'react-icons/lu';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentStaff,
  assignDepartmentStaff,
  removeDepartmentStaff,
  getEmployees,
  updateEmployee,
  getDesignations,
  getBranches,
  getShifts,
  bulkImportDepartments,
} from '../../services/admin/adminService';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import BulkImportModal from '../../components/common/BulkImportModal';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });
  const [toastMsg, setToastMsg] = useState(null);

  // View Staff Modal states
  const [viewStaffDept, setViewStaffDept] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffSearch, setStaffSearch] = useState('');

  // Assign Staff Modal states
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
  const [selectedEmpToAssign, setSelectedEmpToAssign] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  // Edit Staff Modal states
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffFormData, setStaffFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation_id: '',
    branch_id: '',
    shift_id: '',
    status: 'ACTIVE',
  });
  const [designations, setDesignations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [shifts, setShifts] = useState([]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchDepts = async () => {
    try {
      const res = await getDepartments();
      if (res?.data) setDepartments(res.data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  };

  useEffect(() => {
    fetchDepts();
  }, []);

  // Open "View Staff" modal for a specific department
  const handleOpenViewStaff = async (dept) => {
    setViewStaffDept(dept);
    setStaffSearch('');
    setStaffLoading(true);
    try {
      const res = await getDepartmentStaff(dept.id);
      if (res?.data) {
        setStaffList(res.data);
      } else {
        setStaffList([]);
      }
    } catch (err) {
      console.error('Failed to fetch department staff:', err);
      // Fallback: fetch all employees and filter locally
      try {
        const allRes = await getEmployees();
        const emps = allRes?.data || [];
        setStaffList(emps.filter((e) => e.department_id === dept.id || e.department === dept.name));
      } catch (e) {
        setStaffList([]);
      }
    } finally {
      setStaffLoading(false);
    }
  };

  // Open "Assign Staff" sub-modal
  const handleOpenAssignModal = async () => {
    setAssignModalOpen(true);
    setSelectedEmpToAssign('');
    try {
      const res = await getEmployees();
      if (res?.data) {
        setAllEmployees(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch all employees:', err);
    }
  };

  // Assign employee to currently viewed department
  const handleAssignStaffSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmpToAssign || !viewStaffDept) return;

    setAssignLoading(true);
    try {
      await assignDepartmentStaff(viewStaffDept.id, selectedEmpToAssign);
      showToast('Staff member successfully assigned to department!');
      setAssignModalOpen(false);

      // Refresh staff list and department headcount
      const updatedStaff = await getDepartmentStaff(viewStaffDept.id);
      if (updatedStaff?.data) setStaffList(updatedStaff.data);
      fetchDepts();
    } catch (err) {
      console.error('Failed to assign staff:', err);
      // Fallback: direct updateEmployee
      try {
        await updateEmployee(selectedEmpToAssign, { department_id: viewStaffDept.id });
        showToast('Staff member successfully assigned to department!');
        setAssignModalOpen(false);
        const updatedStaff = await getDepartmentStaff(viewStaffDept.id);
        if (updatedStaff?.data) setStaffList(updatedStaff.data);
        fetchDepts();
      } catch (err2) {
        alert(err2.response?.data?.message || 'Failed to assign staff member.');
      }
    } finally {
      setAssignLoading(false);
    }
  };

  // Remove / Unassign staff member from department
  const handleRemoveStaff = async (staffMember) => {
    if (
      !window.confirm(
        `Are you sure you want to remove ${staffMember.name} from the ${viewStaffDept.name} department?`
      )
    ) {
      return;
    }

    try {
      await removeDepartmentStaff(viewStaffDept.id, staffMember.id);
      showToast(`${staffMember.name} removed from ${viewStaffDept.name} department.`);
      // Refresh staff list & departments
      const updatedStaff = await getDepartmentStaff(viewStaffDept.id);
      if (updatedStaff?.data) setStaffList(updatedStaff.data);
      fetchDepts();
    } catch (err) {
      console.error('Failed to remove staff:', err);
      try {
        await updateEmployee(staffMember.id, { department_id: null });
        showToast(`${staffMember.name} removed from ${viewStaffDept.name} department.`);
        const updatedStaff = await getDepartmentStaff(viewStaffDept.id);
        if (updatedStaff?.data) setStaffList(updatedStaff.data);
        fetchDepts();
      } catch (err2) {
        alert(err2.response?.data?.message || 'Failed to remove staff member.');
      }
    }
  };

  // Open Edit Staff modal
  const handleOpenEditStaff = async (staffMember) => {
    setEditingStaff(staffMember);
    setStaffFormData({
      first_name: staffMember.first_name || '',
      last_name: staffMember.last_name || '',
      email: staffMember.email || '',
      phone: staffMember.phone || '',
      designation_id: staffMember.designation_id || '',
      branch_id: staffMember.branch_id || '',
      shift_id: staffMember.shift_id || '',
      status: staffMember.status || 'ACTIVE',
    });

    // Load designations, branches, shifts if not loaded
    try {
      const [desRes, brRes, shRes] = await Promise.all([
        getDesignations(),
        getBranches(),
        getShifts(),
      ]);
      if (desRes?.data) setDesignations(desRes.data);
      if (brRes?.data) setBranches(brRes.data);
      if (shRes?.data) setShifts(shRes.data);
    } catch (err) {
      console.error('Failed to fetch dropdown metadata:', err);
    }
  };

  // Save Edit Staff
  const handleEditStaffSubmit = async (e) => {
    e.preventDefault();
    if (!editingStaff) return;

    try {
      await updateEmployee(editingStaff.id, staffFormData);
      showToast(`Updated profile for ${staffFormData.first_name} ${staffFormData.last_name}`);
      setEditingStaff(null);

      // Refresh staff list
      if (viewStaffDept) {
        const updatedStaff = await getDepartmentStaff(viewStaffDept.id);
        if (updatedStaff?.data) setStaffList(updatedStaff.data);
      }
      fetchDepts();
    } catch (err) {
      console.error('Failed to update employee:', err);
      alert(err.response?.data?.message || 'Failed to update employee.');
    }
  };

  // Export Staff list of current department to Excel or CSV
  const exportDepartmentStaff = (format = 'xlsx') => {
    if (!viewStaffDept || staffList.length === 0) {
      alert('No staff members to export in this department.');
      return;
    }

    const exportData = staffList.map((emp) => ({
      'Employee Code': emp.employee_code || '',
      'Full Name': emp.name || '',
      'Email': emp.email || '',
      'Phone': emp.phone || '',
      'Designation': emp.designation || '',
      'Branch': emp.branch || '',
      'Shift': emp.shift || '',
      'Status': emp.status || 'Active',
    }));

    const fileName = `${viewStaffDept.name.replace(/[^a-zA-Z0-9]/g, '_')}_Staff_Roster`;
    if (format === 'csv') {
      exportToCSV(exportData, fileName);
    } else {
      exportToExcel(exportData, fileName, 'Staff');
    }
    showToast(`Exported ${viewStaffDept.name} staff as ${format.toUpperCase()}`);
  };

  // Department Add / Edit modals
  const openCreateModal = () => {
    setEditingDept(null);
    setFormData({ name: '', code: '', description: '' });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name || '',
      code: dept.code || '',
      description: dept.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await updateDepartment(editingDept.id, formData);
        showToast(`Department '${formData.name}' updated successfully!`);
      } else {
        await createDepartment(formData);
        showToast(`Department '${formData.name}' created successfully!`);
      }
      setModalOpen(false);
      setEditingDept(null);
      setFormData({ name: '', code: '', description: '' });
      fetchDepts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (dept) => {
    const promptText =
      (dept.employee_count || 0) > 0
        ? `Department "${dept.name}" has ${dept.employee_count} assigned staff member(s). Deleting will unassign them. Are you sure you want to proceed?`
        : `Are you sure you want to delete department "${dept.name}"?`;

    if (window.confirm(promptText)) {
      try {
        await deleteDepartment(dept.id);
        showToast(`Department '${dept.name}' deleted successfully!`);
        fetchDepts();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete department.');
      }
    }
  };

  const exportDepartments = (format = 'xlsx') => {
    if (departments.length === 0) {
      alert('No departments to export');
      return;
    }

    const exportData = departments.map((d) => ({
      'Department Code': d.code || '',
      'Department Name': d.name || '',
      'Headcount': d.employee_count || 0,
      'Status': d.status || 'Active',
      'Description': d.description || '',
    }));

    if (format === 'csv') {
      exportToCSV(exportData, 'Departments_List');
    } else {
      exportToExcel(exportData, 'Departments_List', 'Departments');
    }
    showToast(`Exported departments as ${format.toUpperCase()}`);
  };

  const handleBulkImport = async (parsedData) => {
    const res = await bulkImportDepartments(parsedData);
    showToast(`Imported ${res?.count || parsedData.length} departments successfully!`);
    fetchDepts();
  };

  const filtered = departments.filter((d) =>
    `${d.name} ${d.code}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredStaff = staffList.filter((emp) =>
    `${emp.name} ${emp.employee_code} ${emp.email} ${emp.designation}`
      .toLowerCase()
      .includes(staffSearch.toLowerCase())
  );

  // Eligible employees for assigning to department (who are not already in this department)
  const assignableEmployees = allEmployees.filter(
    (emp) => emp.department_id !== viewStaffDept?.id && emp.department !== viewStaffDept?.name
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Department Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A9C4D5] mt-0.5">
            Organize divisions, inspect departmental staff rosters, assign employees, and manage headcount distribution.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => exportDepartments('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export all departments as Excel (.xlsx)"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-500" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportDepartments('csv')}
            className="flex items-center gap-1.5 px-3 py-2 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Export all departments as CSV"
          >
            <LuFileSpreadsheet size={15} className="text-[#00B8B0]" />
            <span>CSV</span>
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            title="Bulk Import Departments from Excel or CSV"
          >
            <LuUpload size={15} />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition-all active:scale-95 cursor-pointer"
          >
            <LuPlus size={16} /> Add Department
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="app-card p-4">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-[#6A8EAA]">
            <LuSearch size={14} />
          </div>
          <input
            type="text"
            placeholder="Search departments by name or code..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((dept) => (
          <div
            key={dept.id}
            className="app-card p-5 flex flex-col justify-between hover:border-[#00B8B0]/50 transition-all shadow-xs hover:shadow-md border border-slate-200/80 dark:border-[#24566B]/60 rounded-2xl"
          >
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center font-bold shadow-xs">
                    <LuBuilding2 size={22} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                      {dept.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-[#A9C4D5] bg-slate-100 dark:bg-[#061B2C] px-1.5 py-0.5 rounded border border-slate-200 dark:border-[#24566B]">
                        {dept.code || dept.name.substring(0, 3).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  {dept.status || 'Active'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-[#A9C4D5] mb-5 line-clamp-2 leading-relaxed">
                {dept.description ||
                  'Department responsible for organizational execution, team collaboration, and deliverables.'}
              </p>
            </div>

            {/* Card Action Footer */}
            <div className="pt-3.5 border-t border-slate-100 dark:border-[#24566B]/50 flex items-center justify-between text-xs">
              <button
                onClick={() => handleOpenViewStaff(dept)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#00B8B0]/15 hover:bg-[#00B8B0] text-[#00B8B0] hover:text-white font-extrabold transition-all duration-200 cursor-pointer shadow-xs active:scale-95 group"
                title={`Inspect all staff assigned to ${dept.name}`}
              >
                <LuUsers size={14} className="group-hover:scale-110 transition-transform" />
                <span>View Staff ({dept.employee_count || 0})</span>
                <LuArrowRight size={12} className="opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditModal(dept)}
                  className="p-2 rounded-xl text-slate-500 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition cursor-pointer"
                  title="Edit Department Details"
                >
                  <LuEdit2 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(dept)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                  title="Delete Department"
                >
                  <LuTrash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* VIEW STAFF MODAL (Comprehensive Staff Directory by Department)            */}
      {/* ========================================================================= */}
      {viewStaffDept && (
        <div
          className="fixed inset-0 bg-[#061B2C]/80 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 animate-fade-in"
          onClick={() => setViewStaffDept(null)}
        >
          <div
            className="app-card w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl relative rounded-2xl overflow-hidden border border-slate-200 dark:border-[#24566B] animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#24566B]/50 flex items-center justify-between bg-slate-50/50 dark:bg-[#061B2C]/50 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center font-bold">
                  <LuBuilding2 size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {viewStaffDept.name} Staff Directory
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#00B8B0]/20 text-[#00B8B0]">
                      {viewStaffDept.code || 'DEP'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#A9C4D5]">
                    {staffList.length} employee{staffList.length === 1 ? '' : 's'} assigned to this department
                  </p>
                </div>
              </div>

              {/* Quick Actions in Staff Header */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportDepartmentStaff('xlsx')}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-700 dark:text-slate-200 hover:border-emerald-500 text-xs font-bold transition cursor-pointer"
                  title="Export staff roster to Excel (.xlsx)"
                >
                  <LuFileSpreadsheet size={14} className="text-emerald-500" />
                  <span className="hidden sm:inline">Excel</span>
                </button>
                <button
                  onClick={() => exportDepartmentStaff('csv')}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-700 dark:text-slate-200 hover:border-[#00B8B0] text-xs font-bold transition cursor-pointer"
                  title="Export staff roster to CSV"
                >
                  <LuFileSpreadsheet size={14} className="text-[#00B8B0]" />
                  <span className="hidden sm:inline">CSV</span>
                </button>
                <button
                  onClick={handleOpenAssignModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00B8B0] hover:bg-[#009E97] text-white text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition active:scale-95 cursor-pointer"
                >
                  <LuUserPlus size={14} />
                  <span>Assign Staff</span>
                </button>
                <button
                  onClick={() => setViewStaffDept(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition cursor-pointer"
                >
                  <LuX size={20} />
                </button>
              </div>
            </div>

            {/* Staff Search Filter */}
            <div className="p-4 border-b border-slate-100 dark:border-[#24566B]/40 bg-white dark:bg-[#041320]">
              <div className="relative w-full sm:w-80">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-[#6A8EAA]">
                  <LuSearch size={14} />
                </div>
                <input
                  type="text"
                  placeholder="Search staff by name, code, designation..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Staff Table / List Content */}
            <div className="p-4 sm:p-5 overflow-y-auto max-h-[60vh] space-y-3">
              {staffLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
                  <LuRefreshCw size={24} className="animate-spin text-[#00B8B0]" />
                  <p className="text-xs font-semibold">Loading department personnel...</p>
                </div>
              ) : filteredStaff.length === 0 ? (
                <div className="py-12 text-center text-slate-400 dark:text-[#6A8EAA] space-y-3">
                  <LuUsers size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                    {staffSearch ? 'No matching staff members found.' : 'No staff currently assigned to this department.'}
                  </p>
                  {!staffSearch && (
                    <button
                      onClick={handleOpenAssignModal}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#00B8B0] text-white text-xs font-bold hover:bg-[#009E97] transition shadow cursor-pointer"
                    >
                      <LuUserPlus size={14} />
                      <span>Assign Staff Member</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#24566B] text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-[#A9C4D5]">
                        <th className="pb-3 pl-2">Staff Member</th>
                        <th className="pb-3">Designation</th>
                        <th className="pb-3 hidden md:table-cell">Contact</th>
                        <th className="pb-3 hidden sm:table-cell">Branch & Shift</th>
                        <th className="pb-3 text-center">Status</th>
                        <th className="pb-3 pr-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/30 text-xs">
                      {filteredStaff.map((emp) => (
                        <tr
                          key={emp.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-[#082338]/50 transition-colors"
                        >
                          {/* Avatar & Name */}
                          <td className="py-3 pl-2">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  emp.avatar ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    emp.name || 'Staff'
                                  )}&background=00B8B0&color=fff`
                                }
                                alt={emp.name}
                                className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-[#24566B]"
                              />
                              <div>
                                <div className="font-extrabold text-slate-900 dark:text-white">
                                  {emp.name}
                                </div>
                                <div className="text-[10px] font-bold text-[#00B8B0] flex items-center gap-1">
                                  <span>{emp.employee_code || `EMP-${emp.id}`}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Designation */}
                          <td className="py-3">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {emp.designation || 'Staff Associate'}
                            </span>
                          </td>

                          {/* Contact Info */}
                          <td className="py-3 hidden md:table-cell text-slate-500 dark:text-[#A9C4D5]">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1 text-[11px]">
                                <LuMail size={11} className="text-slate-400" />
                                <span>{emp.email}</span>
                              </div>
                              {emp.phone && (
                                <div className="flex items-center gap-1 text-[11px]">
                                  <LuPhone size={11} className="text-slate-400" />
                                  <span>{emp.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Branch & Shift */}
                          <td className="py-3 hidden sm:table-cell text-slate-500 dark:text-[#A9C4D5]">
                            <div className="space-y-0.5 text-[11px]">
                              <div className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                                <LuMapPin size={11} className="text-[#00B8B0]" />
                                <span>{emp.branch || 'Main HQ'}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <LuClock size={11} className="text-slate-400" />
                                <span>{emp.shift || 'General Shift'}</span>
                              </div>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                emp.status === 'ACTIVE'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                              }`}
                            >
                              {emp.status || 'ACTIVE'}
                            </span>
                          </td>

                          {/* Edit & Delete Action Buttons */}
                          <td className="py-3 pr-2 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditStaff(emp)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition cursor-pointer"
                                title="Edit Staff Details"
                              >
                                <LuEdit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleRemoveStaff(emp)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                                title={`Remove ${emp.name} from ${viewStaffDept.name}`}
                              >
                                <LuUserMinus size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-[#24566B]/50 flex items-center justify-between bg-slate-50/50 dark:bg-[#061B2C]/50 text-xs">
              <span className="text-slate-500 dark:text-[#A9C4D5]">
                Showing {filteredStaff.length} of {staffList.length} staff member{staffList.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setViewStaffDept(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-white bg-slate-200 dark:bg-[#24566B] hover:bg-slate-300 dark:hover:bg-[#2c6982] rounded-xl transition cursor-pointer"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ASSIGN STAFF MODAL                                                        */}
      {/* ========================================================================= */}
      {assignModalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/80 backdrop-blur-xs z-60 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setAssignModalOpen(false)}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative rounded-2xl border border-slate-200 dark:border-[#24566B] animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center">
                  <LuUserPlus size={16} />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Assign Staff to {viewStaffDept?.name}
                </h3>
              </div>
              <button
                onClick={() => setAssignModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition cursor-pointer"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleAssignStaffSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Employee to Assign
                </label>
                <select
                  required
                  value={selectedEmpToAssign}
                  onChange={(e) => setSelectedEmpToAssign(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                >
                  <option value="">-- Choose an employee --</option>
                  {assignableEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employee_code || `EMP-${emp.id}`}) - Current:{' '}
                      {emp.department || 'Unassigned'}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Assigning an employee will automatically move them to the {viewStaffDept?.name} department.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignLoading || !selectedEmpToAssign}
                  className="px-4 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] disabled:opacity-50 text-white rounded-xl shadow-md shadow-[#00B8B0]/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  {assignLoading ? <LuRefreshCw size={14} className="animate-spin" /> : <LuUserPlus size={14} />}
                  <span>Assign Staff Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT STAFF MODAL                                                          */}
      {/* ========================================================================= */}
      {editingStaff && (
        <div
          className="fixed inset-0 bg-[#061B2C]/80 backdrop-blur-xs z-60 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setEditingStaff(null)}
        >
          <div
            className="app-card p-6 w-full max-w-lg shadow-2xl relative rounded-2xl border border-slate-200 dark:border-[#24566B] animate-pop-in max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center">
                  <LuEdit2 size={16} />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Edit Staff: {editingStaff.name} ({editingStaff.employee_code || `EMP-${editingStaff.id}`})
                </h3>
              </div>
              <button
                onClick={() => setEditingStaff(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition cursor-pointer"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleEditStaffSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={staffFormData.first_name}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, first_name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={staffFormData.last_name}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, last_name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={staffFormData.email}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, email: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={staffFormData.phone}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Designation
                  </label>
                  <select
                    value={staffFormData.designation_id}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, designation_id: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Select Designation --</option>
                    {designations.map((des) => (
                      <option key={des.id} value={des.id}>
                        {des.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Branch
                  </label>
                  <select
                    value={staffFormData.branch_id}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, branch_id: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Select Branch --</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Shift
                  </label>
                  <select
                    value={staffFormData.shift_id}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, shift_id: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Select Shift --</option>
                    {shifts.map((sh) => (
                      <option key={sh.id} value={sh.id}>
                        {sh.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Account Status
                  </label>
                  <select
                    value={staffFormData.status}
                    onChange={(e) =>
                      setStaffFormData({ ...staffFormData, status: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 text-slate-900 dark:text-white"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md shadow-[#00B8B0]/20 transition cursor-pointer"
                >
                  Update Staff Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT DEPARTMENT MODAL                                               */}
      {/* ========================================================================= */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative rounded-2xl border border-slate-200 dark:border-[#24566B] animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]/50">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {editingDept ? `Edit Department: ${editingDept.name}` : 'Create New Department'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition cursor-pointer"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engineering"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Department Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ENG, HRD, PRD"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Department mission, function, and goals..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md shadow-[#00B8B0]/20 transition cursor-pointer"
                >
                  {editingDept ? 'Update Department' : 'Create Department'}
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
        title="Departments"
        templateColumns={['name', 'code', 'description']}
        sampleData={[
          { name: 'Engineering', code: 'ENG', description: 'Software engineering, cloud infra and IT' },
          { name: 'Human Resources', code: 'HR', description: 'Talent recruitment, employee relations and payroll' },
          { name: 'Finance & Accounts', code: 'FIN', description: 'Financial auditing, accounting and budgeting' },
          { name: 'Sales & Marketing', code: 'MKT', description: 'Revenue generation and brand communication' },
        ]}
        onImport={handleBulkImport}
      />

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#00B8B0] text-white shadow-xl text-xs font-bold border border-teal-400 animate-slide-up">
          <LuCheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Departments;
