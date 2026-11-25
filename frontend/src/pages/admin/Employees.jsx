import React, { useState, useEffect } from 'react';
import { LuUserPlus, LuSearch, LuEye, LuTrash2, LuX, LuPhone, LuMail, LuMapPin, LuCloudUpload as LuUploadCloud, LuFileSpreadsheet, LuCircleCheck as LuCheckCircle2, LuPen as LuEdit2, LuDownload } from 'react-icons/lu';
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  bulkImportEmployees,
  getDepartments,
  getBranches,
  getShifts,
} from '../../services/admin/adminService';
import { useAuth } from '../../context/AuthContext';
import BulkImportModal from '../../components/common/BulkImportModal';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import { formatDate } from '../../utils/dateUtils';

const Employees = () => {
  const { hasPermission } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department_id: '',
    branch_id: '',
    shift_id: '',
    salary: 50000,
    employment_type: 'Full-Time',
    emergency_contact: '',
    attendance_policy: 'OFFICE',
    remote_allowed: false,
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchData = async () => {
    try {
      const [empRes, deptRes, branchRes, shiftRes] = await Promise.all([
        getEmployees(),
        getDepartments(),
        getBranches(),
        getShifts(),
      ]);
      if (empRes?.data) setEmployees(empRes.data);
      if (deptRes?.data) setDepartments(deptRes.data);
      if (branchRes?.data) setBranches(branchRes.data);
      if (shiftRes?.data) setShifts(shiftRes.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingEmployee(null);
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      department_id: '',
      branch_id: '',
      shift_id: '',
      salary: 50000,
      employment_type: 'Full-Time',
      emergency_contact: '',
      attendance_policy: 'OFFICE',
      remote_allowed: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      first_name: emp.first_name || (emp.name ? emp.name.split(' ')[0] : ''),
      last_name: emp.last_name || (emp.name ? emp.name.split(' ').slice(1).join(' ') : ''),
      email: emp.email || '',
      phone: emp.phone || '',
      department_id: emp.department_id || '',
      branch_id: emp.branch_id || '',
      shift_id: emp.shift_id || '',
      salary: emp.salary || 50000,
      employment_type: emp.employment_type || 'Full-Time',
      emergency_contact: emp.emergency_contact || '',
      attendance_policy: emp.attendance_policy || 'OFFICE',
      remote_allowed: Boolean(emp.remote_allowed),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, formData);
        showToast(`Employee '${formData.first_name} ${formData.last_name}' updated successfully!`);
      } else {
        await createEmployee(formData);
        // Automatically update Quick Fill for newly created employee profile
        localStorage.setItem('quick_fill_employee', JSON.stringify({
          email: formData.email,
          password: 'password123',
          name: `${formData.first_name} ${formData.last_name}`
        }));
        showToast(`Employee '${formData.first_name} ${formData.last_name}' added successfully!`);
      }
      setModalOpen(false);
      setEditingEmployee(null);
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        department_id: '',
        branch_id: '',
        shift_id: '',
        salary: 50000,
        employment_type: 'Full-Time',
        emergency_contact: '',
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save employee');
    }
  };

  const handleDeactivate = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this employee profile? All exclusively associated records, documents, and credentials will be removed.')) {
      try {
        await deleteEmployee(id);
        showToast('Employee profile and associated data deleted successfully!');
        fetchData();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete employee profile');
      }
    }
  };

  const exportEmployees = (format = 'xlsx') => {
    if (employees.length === 0) {
      alert('No employees to export');
      return;
    }

    const data = employees.map((emp) => ({
      'Employee Code': emp.employee_code || '',
      'Full Name': emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim(),
      'Email': emp.email || '',
      'Phone': emp.phone || '',
      'Department': emp.department || '',
      'Branch': emp.branch || '',
      'Shift': emp.shift || '',
      'Joining Date': formatDate(emp.joining_date),
      'Salary': emp.salary || 0,
      'Status': emp.status || 'ACTIVE'
    }));

    if (format === 'csv') {
      exportToCSV(data, 'Employees_Roster.csv');
      showToast('Downloaded Employees_Roster.csv');
    } else {
      exportToExcel(data, 'Employees_Roster.xlsx', 'Employees');
      showToast('Downloaded Employees_Roster.xlsx');
    }
  };

  const handleBulkImport = async (records) => {
    try {
      if (!Array.isArray(records) || records.length === 0) {
        alert('No valid employee records found to import.');
        return;
      }

      const res = await bulkImportEmployees(records);
      showToast(res?.message || `Successfully imported ${records.length} employees!`);
      setImportModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Import error:', err);
      alert(err?.response?.data?.message || 'Failed to import employees');
    }
  };

  const filtered = employees.filter((e) => {
    const matchesSearch = `${e.name} ${e.employee_code} ${e.department} ${e.email}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || e.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Employee Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage organization staff records, assigned shifts, branches, and active accounts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportEmployees('xlsx')}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            title="Download Excel (.xlsx) Roster"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => exportEmployees('csv')}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            title="Download CSV (.csv) Roster"
          >
            <LuDownload size={15} className="text-blue-600 dark:text-blue-400" />
            <span>Export CSV</span>
          </button>
          {hasPermission('employee.create') && (
            <>
              <button
                onClick={() => setImportModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#00B8B0] rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                title="Upload Excel or CSV file"
              >
                <LuUploadCloud size={15} className="text-[#00B8B0]" />
                <span>Bulk Import</span>
              </button>
              <button
                onClick={openCreateModal}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <LuUserPlus size={15} /> Add Employee
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <LuSearch size={16} />
          </div>
          <input
            type="text"
            placeholder="Search by name, code, email..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            Department:
          </span>
          <select
            className="w-full sm:w-48 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white font-medium"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3.5 font-semibold text-left">Employee</th>
              <th className="pb-3.5 font-semibold text-left">Code</th>
              <th className="pb-3.5 font-semibold text-left">Department</th>
              <th className="pb-3.5 font-semibold text-left">Designation</th>
              <th className="pb-3.5 font-semibold text-left">Branch</th>
              <th className="pb-3.5 font-semibold text-center">Shift</th>
              <th className="pb-3.5 font-semibold text-center">Status</th>
              <th className="pb-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400 font-medium">
                  No employees found matching your criteria.
                </td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr
                  key={emp.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                >
                  <td className="py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={emp.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">
                          {emp.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {emp.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 align-middle font-extrabold text-blue-600 dark:text-blue-400">
                    {emp.employee_code}
                  </td>
                  <td className="py-3.5 align-middle text-slate-700 dark:text-slate-300 font-medium">
                    {emp.department}
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400">
                    {emp.designation}
                  </td>
                  <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400">
                    <div>{emp.branch}</div>
                    <div className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">
                      {emp.attendance_policy === 'ANYWHERE'
                        ? '🌐 Anywhere (India)'
                        : emp.attendance_policy === 'HYBRID'
                          ? `💼 Hybrid ${emp.remote_allowed ? '(Remote Auth)' : ''}`
                          : '🏢 Office Geofence'}
                    </div>
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {emp.shift}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${
                        emp.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewEmployee(emp)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
                        title="View Profile"
                      >
                        <LuEye size={15} />
                      </button>
                      {hasPermission('employee.edit') && (
                        <button
                          onClick={() => openEditModal(emp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition"
                          title="Edit Employee"
                        >
                          <LuEdit2 size={15} />
                        </button>
                      )}
                      {hasPermission('employee.delete') && (
                        <button
                          onClick={() => handleDeactivate(emp.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition"
                          title="Delete Profile"
                        >
                          <LuTrash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Employee Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => {
            setModalOpen(false);
            setEditingEmployee(null);
          }}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-xl shadow-2xl relative animate-pop-in max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingEmployee ? 'Edit Employee Details' : 'Add New Employee'}
              </h3>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setEditingEmployee(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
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
                    Branch
                  </label>
                  <select
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.branch_id}
                    onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
                  >
                    <option value="">Select Branch</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Shift
                  </label>
                  <select
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.shift_id}
                    onChange={(e) => setFormData({ ...formData, shift_id: e.target.value })}
                  >
                    <option value="">Select Shift</option>
                    {shifts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Monthly Salary (₹)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Attendance Policy
                  </label>
                  <select
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white font-medium"
                    value={formData.attendance_policy || 'OFFICE'}
                    onChange={(e) => setFormData({ ...formData, attendance_policy: e.target.value })}
                  >
                    <option value="OFFICE">Office Location (Strict Geofence)</option>
                    <option value="ANYWHERE">Anywhere in India (Field & Roaming)</option>
                    <option value="HYBRID">Hybrid Attendance (Office / Approved Remote)</option>
                  </select>
                </div>
                {formData.attendance_policy === 'HYBRID' && (
                  <div className="flex items-center gap-2 pt-5">
                    <input
                      type="checkbox"
                      id="remote_allowed_cb"
                      checked={Boolean(formData.remote_allowed)}
                      onChange={(e) => setFormData({ ...formData, remote_allowed: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    <label htmlFor="remote_allowed_cb" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                      Authorize Remote / Field Work
                    </label>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition"
                >
                  {editingEmployee ? 'Update Employee' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewEmployee && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setViewEmployee(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Employee Profile
              </h3>
              <button
                onClick={() => setViewEmployee(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <div className="text-center mt-4">
              <img
                src={viewEmployee.avatar}
                alt=""
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 mx-auto mb-2"
              />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {viewEmployee.name}
              </h3>
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {viewEmployee.designation}
              </div>
              <span
                className={`inline-block mt-2 px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${
                  viewEmployee.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                }`}
              >
                {viewEmployee.status}
              </span>

              <div className="mt-5 text-left bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Employee ID:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {viewEmployee.employee_code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Email:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {viewEmployee.email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Department:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {viewEmployee.department}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Branch:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {viewEmployee.branch}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Shift:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {viewEmployee.shift}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Attendance Policy:</span>
                  <span className="font-bold text-teal-600 dark:text-teal-400">
                    {viewEmployee.attendance_policy === 'ANYWHERE'
                      ? 'Anywhere in India'
                      : viewEmployee.attendance_policy === 'HYBRID'
                        ? `Hybrid (${viewEmployee.remote_allowed ? 'Remote Authorized' : 'Office Only'})`
                        : 'Office Location (Geofenced)'}
                  </span>
                </div>
                {viewEmployee.joining_date && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Joining Date:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatDate(viewEmployee.joining_date)}
                    </span>
                  </div>
                )}
                {viewEmployee.salary ? (
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Monthly Salary:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{parseFloat(viewEmployee.salary).toLocaleString('en-IN')}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal Supporting Excel and CSV */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleBulkImport}
        title="Bulk Import Employees"
        description="Upload an Excel (.xlsx, .xls) or CSV file with employee personal and job details."
        columns={['first_name', 'last_name', 'email', 'phone', 'salary', 'employment_type']}
        sampleData={[
          {
            first_name: 'Sarah',
            last_name: 'Connor',
            email: 'sarah.c@example.com',
            phone: '+1 555 901 2233',
            salary: 65000,
            employment_type: 'Full-Time',
          },
          {
            first_name: 'David',
            last_name: 'Miller',
            email: 'david.m@example.com',
            phone: '+1 555 901 4455',
            salary: 58000,
            employment_type: 'Full-Time',
          },
        ]}
        baseFileName="Employees"
      />

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 dark:border-slate-200 text-xs font-semibold animate-fade-in">
          <LuCheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Employees;
