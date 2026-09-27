import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import {
  getRoles,
  getPermissions,
  updateRolePermissions,
  createRole,
  deleteRole
} from '../../services/admin/adminService';
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  Check,
  X,
  Plus,
  Trash2,
  Lock,
  Unlock,
  Key,
  Layers,
  LayoutDashboard,
  Clock,
  Calendar,
  Building2,
  PartyPopper,
  DollarSign,
  TrendingUp,
  FileBarChart2,
  Bell,
  Settings,
  AlertCircle,
  Save,
  RotateCcw,
  Info
} from 'lucide-react';

const MODULE_ICONS = {
  Dashboard: LayoutDashboard,
  Employees: Users,
  Attendance: Clock,
  Leaves: Calendar,
  Organization: Building2,
  Holidays: PartyPopper,
  Payroll: DollarSign,
  'AI Analytics': TrendingUp,
  Reports: FileBarChart2,
  Communication: Bell,
  'System Controls': Settings
};

const MODULE_COLORS = {
  Dashboard: 'from-blue-600 to-indigo-600',
  Employees: 'from-emerald-600 to-teal-600',
  Attendance: 'from-amber-600 to-orange-600',
  Leaves: 'from-purple-600 to-pink-600',
  Organization: 'from-cyan-600 to-blue-600',
  Holidays: 'from-rose-600 to-red-600',
  Payroll: 'from-green-600 to-emerald-700',
  'AI Analytics': 'from-violet-600 to-purple-800',
  Reports: 'from-sky-600 to-cyan-700',
  Communication: 'from-yellow-600 to-amber-700',
  'System Controls': 'from-slate-700 to-slate-900'
};

const RolesPermissions = () => {
  const { isSuperAdmin } = useContext(AuthContext);

  const [roles, setRoles] = useState([]);
  const [permissionsGrouped, setPermissionsGrouped] = useState({});
  const [allPermissions, setAllPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // New role modal state
  const [showAddRoleModal, setShowAddRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        getRoles(),
        getPermissions()
      ]);

      const fetchedRoles = rolesRes?.data || [];
      const fetchedPerms = permsRes?.data || { all: [], grouped: {} };

      setRoles(fetchedRoles);
      setAllPermissions(fetchedPerms.all || []);
      setPermissionsGrouped(fetchedPerms.grouped || {});

      if (fetchedRoles.length > 0) {
        // Select Super Admin or first role by default
        const defaultRole = fetchedRoles.find(r => r.name === 'admin') || fetchedRoles[0];
        setSelectedRoleId(defaultRole.id);
        setSelectedPermissions(new Set(defaultRole.permission_ids || []));
      }
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to load roles and permissions data',
        type: 'error'
      });
    } finally {
      setLoading(false);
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

      // Update local roles state
      setRoles((prev) =>
        prev.map((r) =>
          r.id === selectedRoleId
            ? { ...r, permission_ids: permissionArray }
            : r
        )
      );

      setMessage({
        text: res?.message || 'Role permissions successfully saved & applied to the system!',
        type: 'success'
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to update role permissions.',
        type: 'error'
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
      const res = await createRole({
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
        permission_ids: Array.from(selectedPermissions)
      });

      setShowAddRoleModal(false);
      setNewRoleName('');
      setNewRoleDesc('');
      setMessage({ text: 'New custom role created successfully!', type: 'success' });
      await fetchInitialData();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to create role.',
        type: 'error'
      });
    } finally {
      setCreatingRole(false);
    }
  };

  const handleDeleteRole = async (roleId, roleName) => {
    if (!window.confirm(`Are you sure you want to delete custom role '${roleName}'?`)) return;

    try {
      await deleteRole(roleId);
      setMessage({ text: `Role '${roleName}' deleted successfully.`, type: 'success' });
      await fetchInitialData();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to delete role.',
        type: 'error'
      });
    }
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-slate-900/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Roles & Page Permissions Governance
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Configure module access rights, navigation permissions, and operational capabilities
              </p>
            </div>
          </div>
        </div>

        {isSuperAdmin && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddRoleModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
            >
              <Plus size={16} />
              <span>Create Custom Role</span>
            </button>
          </div>
        )}
      </div>

      {/* Notification Message */}
      {message.text && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {message.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ text: '', type: '' })}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Roles Selector Row */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            SELECT ROLE TO CONFIGURE ({roles.length} ROLES)
          </span>
          <span className="text-xs text-slate-400">
            Active: <strong className="text-blue-600 dark:text-blue-400">{selectedRole?.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {roles.map((role) => {
            const isSelected = role.id === selectedRoleId;
            const isSuper = role.name === 'admin' || role.name === 'super_admin';
            const isHR = role.name === 'hr_admin' || role.name === 'hr_manager';
            const isEmp = role.name === 'employee';

            let badgeColor = 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700';
            let roleIcon = <Users size={18} />;

            if (isSuper) {
              badgeColor = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
              roleIcon = <ShieldAlert size={18} className="text-amber-500" />;
            } else if (isHR) {
              badgeColor = 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30';
              roleIcon = <ShieldCheck size={18} className="text-blue-500" />;
            } else if (isEmp) {
              badgeColor = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
              roleIcon = <Users size={18} className="text-emerald-500" />;
            }

            return (
              <div
                key={role.id}
                onClick={() => handleSelectRole(role)}
                className={`cursor-pointer rounded-2xl p-4 border transition-all duration-200 relative overflow-hidden ${
                  isSelected
                    ? 'bg-white dark:bg-slate-800/90 border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/30 shadow-lg'
                    : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 w-8 h-8 bg-blue-600 text-white flex items-center justify-center rounded-bl-xl shadow-xs">
                    <Check size={14} />
                  </div>
                )}

                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2.5 rounded-xl border ${badgeColor}`}>
                    {roleIcon}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white capitalize">
                      {role.name.replace(/_/g, ' ')}
                    </h3>
                    <div className="text-[10px] font-semibold text-slate-400">
                      {role.user_count} Assigned User{role.user_count === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {role.description || 'Custom organization role'}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">
                    {role.permission_ids?.length || 0} / {allPermissions.length} Rights
                  </span>
                  {!role.is_system_role && isSuperAdmin && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRole(role.id, role.name);
                      }}
                      className="text-rose-500 hover:text-rose-700 p-1 rounded-md"
                      title="Delete Custom Role"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Permissions Configuration Area */}
      {selectedRole && (
        <div className="bg-white dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
          {/* Active Role Control Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Configuring Permissions For:
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {selectedRole.name.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Granted <strong>{selectedPermissions.size}</strong> out of{' '}
                <strong>{allPermissions.length}</strong> system permissions
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSelectedPermissions(new Set(selectedRole.permission_ids || []))}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>

              {isSuperAdmin && (
                <button
                  onClick={handleSavePermissions}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95"
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Role Permissions'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Module Permission Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Object.entries(permissionsGrouped).map(([moduleName, modulePerms]) => {
              const Icon = MODULE_ICONS[moduleName] || Layers;
              const gradient = MODULE_COLORS[moduleName] || 'from-slate-700 to-slate-900';

              const allModuleSelected = modulePerms.every((p) =>
                selectedPermissions.has(p.id)
              );
              const someModuleSelected = modulePerms.some((p) =>
                selectedPermissions.has(p.id)
              );

              return (
                <div
                  key={moduleName}
                  className="bg-slate-50/60 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4.5 flex flex-col justify-between"
                >
                  <div>
                    {/* Module Header */}
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-xs`}
                        >
                          <Icon size={15} />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                            {moduleName}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {modulePerms.filter((p) => selectedPermissions.has(p.id)).length} / {modulePerms.length} Active
                          </span>
                        </div>
                      </div>

                      {isSuperAdmin && (
                        <div className="flex items-center gap-1 text-[11px] font-bold">
                          <button
                            onClick={() => toggleModulePermissions(moduleName, true)}
                            className="px-2 py-0.5 rounded text-blue-600 hover:bg-blue-500/10 transition"
                          >
                            All
                          </button>
                          <span className="text-slate-300 dark:text-slate-700">|</span>
                          <button
                            onClick={() => toggleModulePermissions(moduleName, false)}
                            className="px-2 py-0.5 rounded text-slate-400 hover:bg-slate-500/10 transition"
                          >
                            None
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Permission Items */}
                    <div className="space-y-2">
                      {modulePerms.map((perm) => {
                        const isChecked = selectedPermissions.has(perm.id);
                        const isSystemRestricted =
                          perm.module === 'System Controls' &&
                          selectedRole.name !== 'admin' &&
                          selectedRole.name !== 'super_admin';

                        return (
                          <div
                            key={perm.id}
                            onClick={() => togglePermission(perm.id)}
                            className={`flex items-start gap-2.5 p-2 rounded-xl transition-colors select-none ${
                              isSuperAdmin
                                ? 'cursor-pointer hover:bg-white dark:hover:bg-slate-700/50'
                                : 'cursor-default'
                            } ${isChecked ? 'bg-blue-500/5 dark:bg-blue-500/10' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={!isSuperAdmin}
                              onChange={() => togglePermission(perm.id)}
                              className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-900 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs text-slate-900 dark:text-slate-200 truncate">
                                  {perm.name.replace(/_/g, ' ')}
                                </span>
                                {isSystemRestricted && (
                                  <Lock size={11} className="text-amber-500 shrink-0" title="Super Admin Policy" />
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 dark:text-slate-400 leading-tight mt-0.5">
                                {perm.description || perm.name}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Custom Role Modal */}
      {showAddRoleModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Create New Custom Role
                </h3>
              </div>
              <button
                onClick={() => setShowAddRoleModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Role Identifier Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. branch_supervisor, payroll_officer"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Role Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the responsibilities and scope of this role..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-start gap-2.5 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-xl text-xs text-blue-700 dark:text-blue-300">
                <Info size={16} className="shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
                <span>The new role will inherit the currently selected permissions ({selectedPermissions.size} items). You can further customize it at any time.</span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddRoleModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingRole}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md transition active:scale-95 disabled:opacity-50"
                >
                  {creatingRole ? 'Creating...' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPermissions;
