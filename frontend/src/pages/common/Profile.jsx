import React, { useState, useContext, useEffect } from 'react';
import {
  Mail,
  Phone,
  Radio,
  ShieldCheck,
  Building2,
  MapPin,
  Clock,
  User,
  Lock,
  Edit3,
  Key,
  Check,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  Camera,
  Save,
  Home,
  HeartHandshake
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { updateProfile, changePassword } from '../../services/authService';

/**
 * Common User Profile Component
 * Shared across both HR/Admin Panel (/admin/profile) and Employee Portal (/employee/profile).
 */
const Profile = () => {
  const { user, updateUser, userRole } = useContext(AuthContext);
  const emp = user?.employee || {};

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit' | 'security'
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Edit Profile Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    emergency_contact: '',
    photo: ''
  });

  // Change Password Form State
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user?.name || '',
        phone: emp?.phone || user?.phone || '',
        address: emp?.address || user?.address || '',
        emergency_contact: emp?.emergency_contact || user?.emergency_contact || '',
        photo: emp?.photo || user?.photo || ''
      });
    }
  }, [user]);

  const userAvatar =
    formData.photo ||
    emp?.photo ||
    user?.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=fff`;

  const userPhone = emp?.phone || user?.phone || 'Not Provided';
  const rfidCode = emp?.rfid_card_number || 'None Assigned';
  const empCode =
    emp?.employee_code ||
    (user?.employee_id ? `EMP-${user.employee_id}` : user?.id ? `USR-${user.id}` : 'N/A');
  const deptName = emp?.department?.name || 'General Operations';
  const desigName =
    emp?.designation?.name ||
    (user?.role === 'admin'
      ? 'Super Administrator'
      : user?.role === 'hr_admin'
      ? 'HR Operations Manager'
      : userRole || 'Staff Member');
  const branchName = emp?.branch?.name
    ? `${emp.branch.name} (Geofence: ${emp.branch.geofence_radius || 300}m)`
    : 'Ahmedabad Headquarters (Main)';
  const shiftName = emp?.shift?.name
    ? `${emp.shift.name} (${emp.shift.start_time || '09:00'} – ${emp.shift.end_time || '18:00'})`
    : 'Standard Morning Shift (09:00 AM – 06:00 PM)';

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await updateProfile(formData);
      if (res?.data?.user) {
        updateUser(res.data.user);
      }
      setMessage({
        text: 'Personal profile details updated successfully!',
        type: 'success'
      });
      setActiveTab('overview');
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to update profile.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (passData.newPassword !== passData.confirmPassword) {
      setMessage({ text: 'New passwords do not match.', type: 'error' });
      return;
    }

    if (passData.newPassword.length < 6) {
      setMessage({ text: 'New password must be at least 6 characters long.', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      await changePassword({
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });
      setMessage({
        text: 'Account password changed successfully!',
        type: 'success'
      });
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setActiveTab('overview');
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || 'Failed to change password. Please verify current password.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Account & Profile Settings
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your personal identity, contact details, security credentials, and organization parameters
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1 text-xs font-bold">
          <button
            onClick={() => {
              setActiveTab('overview');
              setMessage({ text: '', type: '' });
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User size={14} />
            <span>Overview</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('edit');
              setMessage({ text: '', type: '' });
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'edit'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Edit3 size={14} />
            <span>Edit Profile</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('security');
              setMessage({ text: '', type: '' });
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'security'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Key size={14} />
            <span>Security</span>
          </button>
        </div>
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

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Identity Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm text-center flex flex-col justify-between">
            <div>
              <div className="relative inline-block mb-3">
                <img
                  src={userAvatar}
                  alt={user?.name || 'Profile'}
                  className="w-24 h-24 rounded-full object-cover border-4 border-blue-500/30 dark:border-blue-500/40 mx-auto shadow-md"
                />
                <button
                  onClick={() => setActiveTab('edit')}
                  className="absolute bottom-0 right-0 p-1.5 rounded-full bg-blue-600 text-white shadow-md hover:bg-blue-700 transition"
                  title="Edit Profile Photo"
                >
                  <Camera size={13} />
                </button>
              </div>

              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                {user?.name || 'Employee'}
              </h2>
              <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {desigName}
              </div>

              <div className="inline-flex items-center gap-1 mt-2 px-3 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <span>●</span>
                <span>{user?.status || 'ACTIVE'} ACCOUNT</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-left space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                <Mail size={15} className="text-slate-400 shrink-0" />
                <span className="truncate font-semibold">{user?.email || 'emp@example.com'}</span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                <Phone size={15} className="text-slate-400 shrink-0" />
                <span className="font-semibold">{userPhone}</span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                <Radio size={15} className="text-purple-500 shrink-0" />
                <span>
                  RFID UID: <strong className="text-slate-900 dark:text-white">{rfidCode}</strong>
                </span>
              </div>

              {formData.emergency_contact && (
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                  <HeartHandshake size={15} className="text-rose-500 shrink-0" />
                  <span>
                    Emergency: <strong className="text-slate-900 dark:text-white">{formData.emergency_contact}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Work & Location Parameters */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Organizational & Shift Parameters
                </h3>
                <button
                  onClick={() => setActiveTab('edit')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  <Edit3 size={13} />
                  <span>Edit Details</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">EMPLOYEE CODE</div>
                  <div className="text-base font-black text-blue-600 dark:text-blue-400 mt-1">{empCode}</div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">DEPARTMENT</div>
                  <div className="text-base font-black text-slate-900 dark:text-white mt-1">{deptName}</div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ASSIGNED SHIFT</div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">{shiftName}</div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PRIMARY BRANCH</div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">{branchName}</div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded-xl p-4 flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 shrink-0">
                <ShieldCheck size={24} />
              </div>
              <div>
                <div className="text-xs font-extrabold text-blue-900 dark:text-blue-200">
                  Digital Authentication & RBAC Active
                </div>
                <div className="text-[11px] text-blue-800 dark:text-blue-400 mt-0.5">
                  Your account is protected with cryptographic JWT verification and multi-modal punch permissions (Manual, Dynamic QR Code, GPS Geofencing, RFID Card).
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDIT PROFILE FORM */}
      {activeTab === 'edit' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl mx-auto">
          <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
              <Edit3 size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Edit Personal Information
              </h3>
              <p className="text-xs text-slate-400">
                Update your contact details and display avatar
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Display Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  placeholder="Relative / Spouse (+91...)"
                  value={formData.emergency_contact}
                  onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Residential Address
              </label>
              <textarea
                rows={2}
                placeholder="Street address, City, Pincode"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Avatar Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/... or https://ui-avatars.com/..."
                value={formData.photo}
                onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition active:scale-95"
              >
                <Save size={15} />
                <span>{loading ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: SECURITY & PASSWORD FORM */}
      {activeTab === 'security' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-xl mx-auto">
          <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <Lock size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Change Password & Credentials
              </h3>
              <p className="text-xs text-slate-400">
                Update your login password securely
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Current Password *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPass ? 'text' : 'password'}
                  required
                  placeholder="Enter current password"
                  value={passData.currentPassword}
                  onChange={(e) => setPassData({ ...passData, currentPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showCurrentPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                New Password *
              </label>
              <div className="relative">
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  placeholder="At least 6 characters"
                  value={passData.newPassword}
                  onChange={(e) => setPassData({ ...passData, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                placeholder="Re-type new password"
                value={passData.confirmPassword}
                onChange={(e) => setPassData({ ...passData, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition active:scale-95"
              >
                <Save size={15} />
                <span>{loading ? 'Changing...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
