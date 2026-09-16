import React, { useContext } from 'react';
import { Mail, Phone, Radio, ShieldCheck, Building2, MapPin, Clock } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const emp = user?.employee || {};

  const userAvatar = emp?.photo || user?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=fff`;
  const userPhone = emp?.phone || '+1 555 019 9000';
  const rfidCode = emp?.rfid_card_number || 'RFID-ACTIVE-KEY';
  const empCode = emp?.employee_code || `EMP-${user?.id || 1001}`;
  const deptName = emp?.department?.name || 'General Department';
  const desigName = emp?.designation?.name || (user?.role?.includes('admin') ? 'HR Administrator' : 'Staff Associate');
  const branchName = emp?.branch?.name ? `${emp.branch.name} (Geofence: ${emp.branch.geofence_radius || 300}m)` : 'Headquarters Campus';
  const shiftName = emp?.shift?.name || 'Standard Morning Shift (09:00 AM – 06:00 PM)';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Employee Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Your organizational credentials, emergency contacts, branch GPS bounds, and shift mappings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm text-center">
          <img
            src={userAvatar}
            alt={user?.name || 'Profile'}
            className="w-20 h-20 rounded-full object-cover border-2 border-blue-500 mx-auto mb-3 shadow-sm"
          />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{user?.name || 'Employee'}</h2>
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">{desigName}</div>
          <span className="inline-block mt-2 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            {user?.status || 'ACTIVE'} EMPLOYEE
          </span>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-left space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Mail size={15} className="text-slate-400 shrink-0" />
              <span className="truncate">{user?.email || 'emp@example.com'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Phone size={15} className="text-slate-400 shrink-0" />
              <span>{userPhone}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Radio size={15} className="text-purple-500 shrink-0" />
              <span>RFID: <strong className="text-slate-900 dark:text-white">{rfidCode}</strong></span>
            </div>
          </div>
        </div>

        {/* Work & Location Details */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Employment & Shift Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase">EMPLOYEE ID</div>
                <div className="text-base font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">{empCode}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase">DEPARTMENT</div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{deptName}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase">ASSIGNED SHIFT</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{shiftName}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                <div className="text-[10px] font-bold text-slate-400 uppercase">PRIMARY BRANCH</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{branchName}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 rounded-xl p-4 flex items-center gap-3">
            <ShieldCheck size={24} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-blue-900 dark:text-blue-300">Digital Punch Verified</div>
              <div className="text-[11px] text-blue-800 dark:text-blue-400">
                Authorized to punch attendance via GPS Geofencing, Dynamic QR Code scanner, or Physical RFID badge.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
