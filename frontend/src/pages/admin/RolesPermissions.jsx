import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import {
  getRoles,
  getPermissions,
  updateRolePermissions,
  createRole,
  deleteRole,
  getUsers,
  createUserAccount,
  getUserAccessDetails,
  updateUserRole,
  updateUserPermissions,
  updateUserStatus,
  deleteUser,
} from '../../services/admin/adminService';
import { LuShieldCheck, LuShieldAlert, LuUsers, LuCheck, LuX, LuPlus, LuTrash2, LuLock, LuLockOpen as LuUnlock, LuKey, LuLayers, LuLayoutDashboard, LuClock, LuCalendar, LuBuilding2, LuPartyPopper, LuDollarSign, LuTrendingUp, LuChartColumn as LuFileBarChart2, LuBell, LuSettings, LuCircleAlert as LuAlertCircle, LuSave, LuRotateCcw, LuInfo, LuSearch, LuUserCheck, LuUserX, LuCircleHelp as LuHelpCircle, LuChevronRight, LuFilter, LuDownload } from 'react-icons/lu';

const MODULE_ICONS = {
  Dashboard: LuLayoutDashboard,
  'Employee Management': LuUsers,
  Employees: LuUsers,
  'Attendance Management': LuClock,
  Attendance: LuClock,
  'Leave Management': LuCalendar,
  Leaves: LuCalendar,
  Organization: LuBuilding2,
  'Holiday Management': LuPartyPopper,
  Holidays: LuPartyPopper,
  'Payroll Management': LuDollarSign,
  Payroll: LuDollarSign,
  'AI Analytics': LuTrendingUp,
  'Reports and Analytics': LuFileBarChart2,
  Reports: LuFileBarChart2,
  'Notification Management': LuBell,
  Communication: LuBell,
  'User Management': LuKey,
  'Role Management': LuShieldCheck,
  'Permission Management': LuLayers,
  'System Settings': LuSettings,
  'Audit Logs': LuLock,
};

const MODULE_COLORS = {
  Dashboard: 'from-blue-600 to-indigo-600',
  'Employee Management': 'from-emerald-600 to-teal-600',
  'Attendance Management': 'from-amber-600 to-orange-600',
  'Leave Management': 'from-purple-600 to-pink-600',
  'Holiday Management': 'from-rose-600 to-red-600',
  'Payroll Management': 'from-green-600 to-emerald-700',
  'Reports and Analytics': 'from-sky-600 to-cyan-700',
  'Notification Management': 'from-yellow-600 to-amber-700',
  'User Management': 'from-indigo-600 to-purple-700',
  'Role Management': 'from-teal-600 to-cyan-700',
  'Permission Management': 'from-fuchsia-600 to-pink-700',
  'System Settings': 'from-slate-700 to-slate-900',
  'Audit Logs': 'from-neutral-700 to-zinc-900',
};

const RolesPermissions = ({ defaultTab = 'roles' }) => {
  const { isSuperAdmin, hasPermission, refreshPermissions } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState(defaultTab); // 'roles' or 'users'

  // --- Roles Tab State ---
  const [roles, setRoles] = useState([]);
  const [permissionsGrouped, setPermissionsGrouped] = useState({});
  const [allPermissions, setAllPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Add role modal
  const [showAddRoleModal, setShowAddRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);

  // Create User modal
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [createUserForm, setCreateUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role_id: '',
    phone: '',
  });
  const [creatingUser, setCreatingUser] = useState(false);

  // --- User Access Tab State ---
  const [usersList, setUsersList] = useState([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL'); // 'ALL', 'ACTIVE', 'INACTIVE'
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userAccessData, setUserAccessData] = useState(null);
  const [userOverrides, setUserOverrides] = useState({}); // permission_id -> 'INHERIT' | 'ALLOW' | 'DENY'
  const [loadingUserAccess, setLoadingUserAccess] = useState(false);
  const [savingUserAccess, setSavingUserAccess] = useState(false);
  const [selectedUserRole, setSelectedUserRole] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === 'users' && usersList.length === 0) {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([getRoles(), getPermissions()]);

      const fetchedRoles = rolesRes?.data || [];
      const fetchedPerms = permsRes?.data || { all: [], grouped: {} };

      setRoles(fetchedRoles);
      setAllPermissions(fetchedPerms.all || []);
      setPermissionsGrouped(fetchedPerms.grouped || {});

      if (fetchedRoles.length > 0) {
        const defaultRole = fetchedRoles.find((r) => r.name === 'admin') || fetchedRoles[0];
        setSelectedRoleId(defaultRole.id);
        setSelectedPermissions(new Set(defaultRole.permission_ids || []));
      }
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to load roles and permissions data',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      const users = res?.data || [];
      setUsersList(users);
      if (users.length > 0 && !selectedUserId) {
        handleSelectUser(users[0].id);
      }
    } catch (err) {
      console.error('Failed to load users for access management:', err);
    }
  };

  const handleSelectRole = (role) => {
    setSelectedRoleId(role.id);
    setSelectedPermissions(new Set(role.permission_ids || []));
    setMessage({ text: '', type: '' });
  };

  const togglePermission = (permissionId) => {
    if (!isSuperAdmin) return;
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }
      return next;
    });
  };

  const toggleModulePermissions = (moduleName, selectAll) => {
    if (!isSuperAdmin) return;
    const modulePerms = permissionsGrouped[moduleName] || [];
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      modulePerms.forEach((p) => {
        if (selectAll) {
          next.add(p.id);
        } else {
          next.delete(p.id);
        }
      });
      return next;
    });
  };

  const handleSavePermissions = async () => {
    if (!isSuperAdmin) {
      setMessage({ text: 'Only Super Administrators can update role permissions.', type: 'error' });
      return;
    }

    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const permissionArray = Array.from(selectedPermissions);
      const res = await updateRolePermissions(selectedRoleId, permissionArray);

      setRoles((prev) =>
        prev.map((r) => (r.id === selectedRoleId ? { ...r, permission_ids: permissionArray } : r))
      );

      setMessage({
        text: res?.message || 'Role permissions successfully saved & applied to the system!',
        type: 'success',
      });
      localStorage.setItem('permissions_updated', Date.now().toString());
      await refreshPermissions();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to update role permissions.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    setCreatingRole(true);
    try {
      await createRole({
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
        permission_ids: Array.from(selectedPermissions),
      });

      setShowAddRoleModal(false);
      setNewRoleName('');
      setNewRoleDesc('');
      setMessage({ text: 'New custom role created successfully!', type: 'success' });
      await fetchInitialData();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to create role.',
        type: 'error',
      });
    } finally {
      setCreatingRole(false);
    }
  };

  const handleDeleteRole = async (roleId, roleName) => {
    if (!window.confirm(`Are you sure you want to delete custom role '${roleName}'?`)) return;

    try {
      const res = await deleteRole(roleId);
      setMessage({ text: res?.message || `Role '${roleName}' deleted successfully.`, type: 'success' });
      if (selectedRoleId === roleId) {
        setSelectedRoleId(null);
        setSelectedPermissions(new Set());
      }
      await fetchInitialData();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to delete role.',
        type: 'error',
      });
    }
  };

  // --- User Access Handlers ---
  const handleSelectUser = async (userId) => {
    setSelectedUserId(userId);
    setLoadingUserAccess(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await getUserAccessDetails(userId);
      const data = res?.data;
      setUserAccessData(data);
      setSelectedUserRole(data?.user?.role_id || '');

      const initialOverrides = {};
      if (data?.matrix) {
        data.matrix.forEach((m) => {
          initialOverrides[m.permission_id] = m.user_override; // 'INHERIT', 'ALLOW', or 'DENY'
        });
      }
      setUserOverrides(initialOverrides);
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to load user access configuration',
        type: 'error',
      });
    } finally {
      setLoadingUserAccess(false);
    }
  };

  const handleSetUserOverride = (permissionId, effect) => {
    setUserOverrides((prev) => ({
      ...prev,
      [permissionId]: effect,
    }));
  };

  const handleUserRoleChange = async (newRoleId) => {
    if (!selectedUserId) return;
    try {
      await updateUserRole(selectedUserId, newRoleId);
      setMessage({ text: 'User role updated successfully!', type: 'success' });
      // Refresh user details
      await handleSelectUser(selectedUserId);
      await fetchUsers();
      await refreshPermissions();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to update user role.',
        type: 'error',
      });
    }
  };

  const handleUserStatusChange = async (newStatus) => {
    if (!selectedUserId) return;
    if (userAccessData?.user?.status === newStatus) return;
    setUpdatingStatus(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await updateUserStatus(selectedUserId, newStatus);
      setMessage({
        text: res?.message || `User account status successfully updated to ${newStatus}!`,
        type: 'success',
      });
      setUserAccessData((prev) =>
        prev ? { ...prev, user: { ...prev.user, status: newStatus } } : prev
      );
      setUsersList((prev) =>
        prev.map((u) => (u.id === selectedUserId ? { ...u, status: newStatus } : u))
      );
      await refreshPermissions();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to update user status.',
        type: 'error',
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!user || user.id === 1) {
      alert('Root Super Administrator account cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete user account "${user.email}"?`)) return;

    try {
      const res = await deleteUser(user.id);
      setMessage({ text: res?.message || `User '${user.email}' deleted successfully.`, type: 'success' });
      setSelectedUserId(null);
      setUserAccessData(null);
      await fetchUsers();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to delete user account.',
        type: 'error',
      });
    }
  };

  const handleSaveUserOverrides = async () => {
    if (!selectedUserId) return;
    setSavingUserAccess(true);
    setMessage({ text: '', type: '' });

    try {
      const overridesArray = Object.keys(userOverrides).map((pId) => ({
        permission_id: parseInt(pId, 10),
        effect: userOverrides[pId],
      }));

      await updateUserPermissions(selectedUserId, overridesArray);
      setMessage({
        text: `Access permissions configuration for ${userAccessData?.user?.name} successfully updated!`,
        type: 'success',
      });
      localStorage.setItem('permissions_updated', Date.now().toString());
      await handleSelectUser(selectedUserId);
      await refreshPermissions();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to save user permission overrides.',
        type: 'error',
      });
    } finally {
      setSavingUserAccess(false);
    }
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (!createUserForm.name || !createUserForm.email || !createUserForm.password) {
      setMessage({ text: 'Please fill in name, email, and password.', type: 'error' });
      return;
    }
    if (createUserForm.password.length < 6) {
      setMessage({ text: 'Password must be at least 6 characters long.', type: 'error' });
      return;
    }
    setCreatingUser(true);
    try {
      const res = await createUserAccount({
        name: createUserForm.name.trim(),
        email: createUserForm.email.trim().toLowerCase(),
        password: createUserForm.password,
        role_id: createUserForm.role_id ? parseInt(createUserForm.role_id, 10) : undefined,
        phone: createUserForm.phone || undefined,
      });
      setMessage({
        text: res?.message || 'New user account successfully provisioned in MySQL!',
        type: 'success',
      });
      setShowCreateUserModal(false);
      setCreateUserForm({ name: '', email: '', password: '', role_id: '', phone: '' });
      await fetchUsers();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to create user account.',
        type: 'error',
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleResetUserToInherit = () => {
    if (!window.confirm('Reset all individual permissions to inherit directly from the role?')) return;
    const reset = {};
    if (userAccessData?.matrix) {
      userAccessData.matrix.forEach((m) => {
        reset[m.permission_id] = 'INHERIT';
      });
    }
    setUserOverrides(reset);
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.role?.toLowerCase().includes(userSearchQuery.toLowerCase());
    const matchesStatus =
      userStatusFilter === 'ALL' || (u.status || 'ACTIVE') === userStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const hasUnsavedOverrides = Boolean(
    userAccessData?.matrix?.some((row) => {
      const current = userOverrides[row.permission_id] || 'INHERIT';
      const original = row.user_override || 'INHERIT';
      return current !== original;
    })
  );

  const exportUsersCSV = () => {
    if (usersList.length === 0) {
      alert('No users to export');
      return;
    }
    const headers = ['User ID', 'Name', 'Email', 'Role', 'Status'];
    const rows = usersList.map((u) => [
      u.id,
      `"${u.name || ''}"`,
      `"${u.email || ''}"`,
      `"${u.role || ''}"`,
      `"${u.status || 'ACTIVE'}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `User_Access_Catalog.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setMessage({ text: 'Downloaded User_Access_Catalog.csv', type: 'success' });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Tabs */}
      <div className="app-card p-6 shadow-sm border border-slate-200 dark:border-[#24566B] rounded-3xl bg-white dark:bg-[#082B40]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#00B8B0]/10 text-[#00B8B0] border border-[#00B8B0]/20 shadow-sm">
              <LuShieldCheck size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Roles & Dynamic RBAC Governance
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Manage shared role permissions, create custom roles, and configure individual user access overrides
              </p>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-[#061B2C] p-1.5 rounded-2xl border border-slate-200 dark:border-[#24566B] shrink-0">
            <button
              onClick={() => setActiveTab('roles')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'roles'
                  ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/20'
                  : 'text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LuShieldCheck size={16} />
              <span>Role Permissions Matrix</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'users'
                  ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white shadow-md shadow-[#00B8B0]/20'
                  : 'text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LuUsers size={16} />
              <span>User Access Management</span>
            </button>
          </div>
        </div>
      </div>

      {/* Global Message Banner */}
      {message.text && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {message.type === 'success' ? <LuCheck size={18} /> : <LuAlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
          <button
            onClick={() => setMessage({ text: '', type: '' })}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg"
          >
            <LuX size={16} />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 1: ROLE PERMISSIONS MATRIX                                 */}
      {/* ============================================================== */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Roles Selector Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="app-card p-5 border border-slate-200 dark:border-[#24566B] rounded-3xl bg-white dark:bg-[#082B40] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    System Roles Catalog
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Select a role to inspect or update permissions
                  </p>
                </div>
                {isSuperAdmin && (
                  <button
                    onClick={() => setShowAddRoleModal(true)}
                    className="p-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition-all active:scale-95"
                    title="Create Custom Role"
                  >
                    <LuPlus size={16} />
                  </button>
                )}
              </div>

              {/* Roles List */}
              <div className="space-y-2">
                {roles.map((role) => {
                  const isSelected = role.id === selectedRoleId;
                  const isSystem = role.is_system_role || role.id <= 3;
                  return (
                    <div
                      key={role.id}
                      onClick={() => handleSelectRole(role)}
                      className={`p-4 rounded-2xl cursor-pointer border transition-all duration-200 ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#00B8B0]/15 to-[#19D8E5]/15 border-[#00B8B0] shadow-md shadow-[#00B8B0]/10'
                          : 'bg-slate-50/50 dark:bg-[#061B2C]/50 border-slate-200/70 dark:border-[#24566B]/50 hover:border-slate-300 dark:hover:border-[#24566B]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              role.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white capitalize">
                              {role.name.replace(/_/g, ' ')}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              {role.user_count} User{role.user_count !== 1 ? 's' : ''} Assigned
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isSystem
                                ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                                : 'bg-[#00B8B0]/10 text-[#00B8B0] border border-[#00B8B0]/20'
                            }`}
                          >
                            {isSystem ? 'System' : 'Custom'}
                          </span>
                          {!isSystem && isSuperAdmin && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteRole(role.id, role.name);
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                              title="Delete Role"
                            >
                              <LuTrash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Permissions Matrix Panel */}
          <div className="lg:col-span-8 space-y-4">
            <div className="app-card p-6 border border-slate-200 dark:border-[#24566B] rounded-3xl bg-white dark:bg-[#082B40] shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-[#24566B]">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#00B8B0]">
                    Configuring Permissions For
                  </div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white capitalize">
                    {selectedRole ? selectedRole.name.replace(/_/g, ' ') : 'Select a Role'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                    {selectedRole?.description || 'Assign or revoke module capabilities'}
                  </p>
                </div>

                {isSuperAdmin && (
                  <button
                    onClick={handleSavePermissions}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white text-xs font-bold shadow-md shadow-[#00B8B0]/25 hover:shadow-lg transition-all disabled:opacity-50 active:scale-95"
                  >
                    <LuSave size={16} />
                    <span>{saving ? 'Saving...' : 'Save Role Permissions'}</span>
                  </button>
                )}
              </div>

              {/* Grouped Modules */}
              <div className="space-y-6">
                {Object.keys(permissionsGrouped).map((moduleName) => {
                  const modulePerms = permissionsGrouped[moduleName] || [];
                  const Icon = MODULE_ICONS[moduleName] || LuLayers;
                  const allSelected = modulePerms.every((p) => selectedPermissions.has(p.id));
                  const someSelected = modulePerms.some((p) => selectedPermissions.has(p.id));

                  return (
                    <div
                      key={moduleName}
                      className="rounded-2xl border border-slate-200 dark:border-[#24566B]/60 p-4 bg-slate-50/50 dark:bg-[#061B2C]/40 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-[#00B8B0]/10 text-[#00B8B0]">
                            <Icon size={18} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              {moduleName}
                            </h3>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              {modulePerms.filter((p) => selectedPermissions.has(p.id)).length} of{' '}
                              {modulePerms.length} permissions active
                            </span>
                          </div>
                        </div>

                        {isSuperAdmin && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleModulePermissions(moduleName, !allSelected)}
                              className="text-[11px] font-bold text-[#00B8B0] hover:underline px-2 py-1 rounded-lg"
                            >
                              {allSelected ? 'Deselect All' : 'Select All'}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Checkboxes Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                        {modulePerms.map((perm) => {
                          const isChecked = selectedPermissions.has(perm.id);
                          return (
                            <div
                              key={perm.id}
                              onClick={() => togglePermission(perm.id)}
                              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                                isChecked
                                  ? 'bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-500/15'
                                  : 'bg-white dark:bg-[#082B40] border-slate-200 dark:border-[#24566B]/50 hover:border-slate-300'
                              }`}
                            >
                              <div
                                className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                  isChecked
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'border-slate-300 dark:border-slate-600 bg-transparent'
                                }`}
                              >
                                {isChecked && <LuCheck size={12} strokeWidth={3} />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                                  {perm.name}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                                  {perm.description || `Permission to ${perm.name}`}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: USER ACCESS MANAGEMENT & INDIVIDUAL OVERRIDES          */}
      {/* ============================================================== */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* User Search & Selection Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="app-card p-5 border border-slate-200 dark:border-[#24566B] rounded-3xl bg-white dark:bg-[#082B40] shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    User Accounts Directory
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Select a user to review inherited role permissions and configure individual overrides
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCreateUserForm({
                        name: '',
                        email: '',
                        password: '',
                        role_id: roles.find((r) => r.name === 'employee')?.id || '',
                        phone: '',
                      });
                      setShowCreateUserModal(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white rounded-xl text-[11px] font-bold shadow-md shadow-[#00B8B0]/20 hover:shadow-lg transition cursor-pointer"
                    title="Provision New Account"
                  >
                    <LuPlus size={13} />
                    <span>Create User</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportUsersCSV}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-[11px] font-bold transition shadow-xs shrink-0 cursor-pointer"
                    title="Export User Directory to CSV"
                  >
                    <LuDownload size={13} className="text-emerald-500" />
                    <span>Export</span>
                  </button>
                </div>
              </div>

              {/* Search Box */}
              <div className="relative">
                <LuSearch size={16} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search user by name, email, or role..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-[#061B2C] rounded-xl border border-slate-200 dark:border-[#24566B]/60 gap-1 text-[11px] font-bold">
                {['ALL', 'ACTIVE', 'INACTIVE'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setUserStatusFilter(tab)}
                    className={`py-1 rounded-lg transition-all text-center ${
                      userStatusFilter === tab
                        ? 'bg-white dark:bg-[#082B40] text-slate-900 dark:text-white shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {tab === 'ALL' ? 'All Users' : tab}
                  </button>
                ))}
              </div>

              {/* Users List */}
              <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
                {filteredUsers.map((u) => {
                  const isSelected = u.id === selectedUserId;
                  const isRootAdmin = u.id === 1;
                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSelectUser(u.id)}
                      className={`p-3.5 rounded-2xl cursor-pointer border transition-all duration-200 ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#00B8B0]/15 to-[#19D8E5]/15 border-[#00B8B0] shadow-md shadow-[#00B8B0]/10'
                          : 'bg-slate-50/50 dark:bg-[#061B2C]/50 border-slate-200/70 dark:border-[#24566B]/50 hover:border-slate-300 dark:hover:border-[#24566B]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                              u.name
                            )}&background=00B8B0&color=fff`}
                            alt={u.name}
                            className="w-8 h-8 rounded-full shrink-0 border border-[#00B8B0]/30"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {u.name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {u.email}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-2">
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                u.role?.includes('admin')
                                  ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                                  : 'bg-[#00B8B0]/10 text-[#00B8B0] border border-[#00B8B0]/20'
                              }`}
                            >
                              {u.role?.replace(/_/g, ' ') || 'Employee'}
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded-md text-[9px] font-extrabold tracking-wide ${
                                u.status === 'ACTIVE'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {u.status || 'ACTIVE'}
                            </span>
                          </div>
                          {!isRootAdmin && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteUser(u);
                              }}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              title={`Delete user account ${u.email}`}
                            >
                              <LuTrash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* User Overrides Configuration Panel */}
          <div className="lg:col-span-8 space-y-4">
            <div className="app-card p-6 border border-slate-200 dark:border-[#24566B] rounded-3xl bg-white dark:bg-[#082B40] shadow-sm space-y-6">
              {loadingUserAccess ? (
                <div className="py-20 text-center text-xs font-bold text-[#00B8B0]">
                  Loading access configuration...
                </div>
              ) : userAccessData ? (
                <>
                  {/* User Profile Bar & Dedicated Status/Role Management Ribbon */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] space-y-4">
                    {/* Top Row: User Identity & Role Selection */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                            userAccessData.user.name
                          )}&background=00B8B0&color=fff`}
                          alt={userAccessData.user.name}
                          className="w-12 h-12 rounded-2xl border-2 border-[#00B8B0] shadow-sm shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-base font-black text-slate-900 dark:text-white">
                              {userAccessData.user.name}
                            </h2>
                            {userAccessData.is_super_admin && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                                Super Administrator
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {userAccessData.user.email} &bull; ID: #{userAccessData.user.id} &bull; Emp Code: EMP-
                            {userAccessData.user.employee_id || userAccessData.user.id}
                          </div>
                        </div>
                      </div>

                      {/* Assigned Role Reassignment */}
                      <div className="flex items-center gap-2 shrink-0">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400 shrink-0">
                          Assigned Role:
                        </label>
                        <select
                          value={selectedUserRole}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedUserRole(val);
                            handleUserRoleChange(val);
                          }}
                          disabled={userAccessData.user.id === 1}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#24566B] bg-white dark:bg-[#082B40] text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0] disabled:opacity-50 cursor-pointer"
                        >
                          {roles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Bottom Status Ribbon: CURRENT STATUS & CHANGE STATUS */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
                      {/* Left: CURRENT STATUS DISPLAY */}
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                          Current Status:
                        </span>
                        <div
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border shadow-xs ${
                            userAccessData.user.status === 'ACTIVE'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              userAccessData.user.status === 'ACTIVE'
                                ? 'bg-emerald-500 animate-pulse'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span>{userAccessData.user.status || 'ACTIVE'}</span>
                        </div>
                      </div>

                      {/* Right: CHANGE STATUS CONTROLS */}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                          Change Status:
                        </span>
                        {userAccessData.user.id === 1 ? (
                          <span className="text-xs font-bold text-slate-400 italic bg-slate-100 dark:bg-[#061B2C] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24566B]">
                            Root Super Admin Protected
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2 flex-wrap">
                            {/* Segmented Quick Status Pills */}
                            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#061B2C] p-1 border border-slate-200 dark:border-[#24566B]">
                              <button
                                type="button"
                                onClick={() => handleUserStatusChange('ACTIVE')}
                                disabled={updatingStatus || userAccessData.user.status === 'ACTIVE'}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                                  userAccessData.user.status === 'ACTIVE'
                                    ? 'bg-emerald-500 text-white shadow-xs'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-emerald-500/10'
                                } disabled:opacity-60 disabled:cursor-not-allowed`}
                                title="Set user status to ACTIVE"
                              >
                                <LuCheck size={13} />
                                <span>ACTIVE</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUserStatusChange('INACTIVE')}
                                disabled={updatingStatus || userAccessData.user.status === 'INACTIVE'}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                                  userAccessData.user.status === 'INACTIVE'
                                    ? 'bg-rose-500 text-white shadow-xs'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-500/10'
                                } disabled:opacity-60 disabled:cursor-not-allowed`}
                                title="Set user status to INACTIVE"
                              >
                                <LuX size={13} />
                                <span>INACTIVE</span>
                              </button>
                            </div>

                            {/* Dynamic Action Button */}
                            <button
                              type="button"
                              onClick={() =>
                                handleUserStatusChange(
                                  userAccessData.user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
                                )
                              }
                              disabled={updatingStatus}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all border shadow-xs flex items-center gap-1.5 cursor-pointer ${
                                userAccessData.user.status === 'ACTIVE'
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {updatingStatus ? (
                                <span>Updating...</span>
                              ) : userAccessData.user.status === 'ACTIVE' ? (
                                <>
                                  <LuUserX size={13} />
                                  <span>Deactivate Account</span>
                                </>
                              ) : (
                                <>
                                  <LuUserCheck size={13} />
                                  <span>Activate Account</span>
                                </>
                              )}
                            </button>

                            {/* Delete User Button (Non-Root Accounts) */}
                            {userAccessData.user.id !== 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(userAccessData.user)}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                                title="Delete user account"
                              >
                                <LuTrash2 size={13} />
                                <span>Delete User</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Precedence Rules Info Note */}
                  <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-start gap-3 text-xs text-sky-800 dark:text-sky-200">
                    <LuInfo size={18} className="shrink-0 text-sky-500 mt-0.5" />
                    <div>
                      <strong className="font-bold">5-Tier Precedence Engine Active:</strong>
                      <span className="block mt-0.5 text-[11px] text-sky-700 dark:text-sky-300">
                        Explicit <strong>DENY</strong> overrides a role's allow &bull; Explicit <strong>ALLOW</strong>{' '}
                        grants permissions not in the role &bull; <strong>INHERIT</strong> adheres strictly to the
                        assigned role.
                      </span>
                    </div>
                  </div>

                  {/* Actions Header */}
                  <div className="flex items-center justify-between pt-2 pb-1">
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Module Granular Permission Overrides
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleResetUserToInherit}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#061B2C] text-xs font-semibold transition-all"
                      >
                        <LuRotateCcw size={14} />
                        <span>Reset All to Inherit</span>
                      </button>
                      <button
                        onClick={handleSaveUserOverrides}
                        disabled={savingUserAccess}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-white text-xs font-bold transition-all cursor-pointer ${
                          hasUnsavedOverrides
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-400 animate-pulse'
                            : 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] shadow-md shadow-[#00B8B0]/25'
                        } hover:shadow-xl disabled:opacity-50`}
                      >
                        <LuSave size={15} />
                        <span>{savingUserAccess ? 'Saving...' : hasUnsavedOverrides ? 'Save Overrides Now' : 'Save User Access'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Overrides Table */}
                  <div className="rounded-2xl border border-slate-200 dark:border-[#24566B] overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-[#061B2C] text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-[#24566B]">
                        <tr>
                          <th className="py-3 px-4">Permission Name & Module</th>
                          <th className="py-3 px-3 text-center">
                            <div>Role Setting</div>
                            <div className="text-[9px] font-normal text-slate-400">Inherited from Role</div>
                          </th>
                          <th className="py-3 px-3 text-center">
                            <div>Individual Override</div>
                            <div className="text-[9px] font-normal text-slate-400">INHERIT | ALLOW | DENY</div>
                          </th>
                          <th className="py-3 px-4 text-center">
                            <div>Effective Access</div>
                            <div className="text-[9px] font-normal text-slate-400">Live Active Result</div>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/50 font-medium">
                        {userAccessData.matrix.map((row) => {
                          const overrideVal = userOverrides[row.permission_id] || 'INHERIT';

                          // Compute effective status in real-time: explicit override always takes precedence!
                          let liveEffective = row.role_state;
                          if (overrideVal === 'DENY') {
                            liveEffective = 'DENY';
                          } else if (overrideVal === 'ALLOW') {
                            liveEffective = 'ALLOW';
                          } else if (userAccessData.is_super_admin) {
                            liveEffective = 'ALLOW';
                          } else {
                            liveEffective = row.role_state;
                          }

                          return (
                            <tr
                              key={row.permission_id}
                              className="hover:bg-slate-50/50 dark:hover:bg-[#061B2C]/30 transition-colors"
                            >
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900 dark:text-white font-mono text-[11px]">
                                  {row.name}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {row.module} &bull; {row.description}
                                </div>
                              </td>

                              {/* Inherited Role Default */}
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    row.role_state === 'ALLOW'
                                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                      : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                                  }`}
                                >
                                  {row.role_state}
                                </span>
                              </td>

                              {/* 3-State Controls (INHERIT | ALLOW | DENY) */}
                              <td className="py-3 px-3 text-center">
                                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#061B2C] p-1 border border-slate-200 dark:border-[#24566B]">
                                  <button
                                    onClick={() => handleSetUserOverride(row.permission_id, 'INHERIT')}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                      overrideVal === 'INHERIT'
                                        ? 'bg-white dark:bg-[#082B40] text-slate-900 dark:text-white shadow-xs font-black'
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                  >
                                    INHERIT
                                  </button>
                                  <button
                                    onClick={() => handleSetUserOverride(row.permission_id, 'ALLOW')}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                      overrideVal === 'ALLOW'
                                        ? 'bg-emerald-500 text-white shadow-xs font-black'
                                        : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                                    }`}
                                  >
                                    ALLOW
                                  </button>
                                  <button
                                    onClick={() => handleSetUserOverride(row.permission_id, 'DENY')}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                      overrideVal === 'DENY'
                                        ? 'bg-rose-500 text-white shadow-xs font-black'
                                        : 'text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
                                    }`}
                                  >
                                    DENY
                                  </button>
                                </div>
                              </td>

                              {/* Live Effective Access */}
                              <td className="py-3 px-4 text-center">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                    liveEffective === 'ALLOW'
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30'
                                  }`}
                                >
                                  {liveEffective === 'ALLOW' ? <LuCheck size={12} /> : <LuX size={12} />}
                                  {liveEffective}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="py-20 text-center text-xs font-medium text-slate-500">
                  Select a user from the directory on the left to configure access.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Role Modal */}
      {showAddRoleModal && (
        <div className="fixed inset-0 bg-[#061B2C]/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#082B40] rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-[#24566B] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#24566B]">
              <div className="flex items-center gap-2">
                <LuPlus size={18} className="text-[#00B8B0]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Custom Role</h3>
              </div>
              <button
                onClick={() => setShowAddRoleModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Role Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Payroll Officer, Shift Lead"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  placeholder="Explain duties and authorization scope"
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  rows={3}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddRoleModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#061B2C] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingRole}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white text-xs font-bold shadow-md shadow-[#00B8B0]/25 hover:shadow-lg disabled:opacity-50"
                >
                  {creatingRole ? 'Creating...' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create User Account (Admin, HR, or Employee) */}
      {showCreateUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#24566B]">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Create User Account
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Provision an authorized Admin, HR, or Employee account in MySQL
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={createUserForm.name}
                  onChange={(e) => setCreateUserForm({ ...createUserForm, name: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Work Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={createUserForm.email}
                  onChange={(e) => setCreateUserForm({ ...createUserForm, email: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={createUserForm.password}
                  onChange={(e) => setCreateUserForm({ ...createUserForm, password: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Assigned System Role <span className="text-rose-500">*</span>
                </label>
                <select
                  value={createUserForm.role_id}
                  onChange={(e) => setCreateUserForm({ ...createUserForm, role_id: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                >
                  {roles.map((r) => {
                    const isAdminRole = r.name === 'admin';
                    // Only Super Admin can create Admin role
                    if (isAdminRole && !isSuperAdmin) return null;
                    return (
                      <option key={r.id} value={r.id}>
                        {r.name.replace(/_/g, ' ').toUpperCase()} ({r.description || 'System Role'})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={createUserForm.phone}
                  onChange={(e) => setCreateUserForm({ ...createUserForm, phone: e.target.value })}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] bg-slate-50 dark:bg-[#061B2C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#00B8B0]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#061B2C] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white text-xs font-bold shadow-md shadow-[#00B8B0]/25 hover:shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  {creatingUser ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Save Ribbon for Unsaved Overrides */}
      {hasUnsavedOverrides && (
        <div className="fixed bottom-6 right-8 z-50 flex items-center gap-4 px-5 py-3 rounded-2xl bg-slate-900/95 dark:bg-[#061B2C]/95 text-white shadow-2xl border border-emerald-500/40 backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold text-emerald-200">
              Unsaved changes on {userAccessData?.user?.name}'s permissions!
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const reset = {};
                userAccessData.matrix.forEach((m) => {
                  reset[m.permission_id] = m.user_override || 'INHERIT';
                });
                setUserOverrides(reset);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSaveUserOverrides}
              disabled={savingUserAccess}
              className="px-4 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <LuSave size={14} />
              <span>{savingUserAccess ? 'Saving...' : 'Save User Access'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPermissions;
