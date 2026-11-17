import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuShieldAlert, LuArrowLeft, LuHouse as LuHome, LuLock, LuRefreshCw, LuCircleCheck as LuCheckCircle2 } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';

const AccessDenied = ({ requiredPermission }) => {
  const { userRole, isEmployee, refreshPermissions, hasPermission, hasAnyPermission } = useContext(AuthContext);
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);

  // Auto-sync permissions on mount in case admin just granted them
  useEffect(() => {
    let isMounted = true;
    const checkFresh = async () => {
      try {
        await refreshPermissions();
        if (isMounted && requiredPermission) {
          const reqs = requiredPermission.split(' / ').map((s) => s.trim());
          if (reqs.some((r) => hasPermission(r))) {
            window.location.reload();
          }
        }
      } catch (e) {
        // Ignore
      }
    };
    checkFresh();
    return () => {
      isMounted = false;
    };
  }, [refreshPermissions, requiredPermission, hasPermission]);

  const handleSyncPermissions = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      await refreshPermissions();
      const reqs = (requiredPermission || '').split(' / ').map((s) => s.trim());
      if (reqs.some((r) => hasPermission(r))) {
        setSyncMsg({ type: 'success', text: 'Permissions verified! Access granted.' });
        setTimeout(() => {
          window.location.reload();
        }, 600);
      } else {
        setSyncMsg({
          type: 'info',
          text: 'Synced with server. If the administrator just granted access, please ask them to save changes, then click here again.',
        });
      }
    } catch (err) {
      setSyncMsg({ type: 'error', text: 'Failed to synchronize permissions with server.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleReturn = () => {
    if (isEmployee) {
      navigate('/employee/dashboard');
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 animate-fade-in">
      <div className="max-w-md w-full bg-white dark:bg-[#082B40] rounded-3xl p-8 border border-slate-200 dark:border-[#24566B] shadow-xl text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/15">
          <LuShieldAlert size={42} />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 uppercase tracking-wider mb-2">
            <LuLock size={12} />
            403 - Forbidden Access
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Your current role (<strong className="text-slate-700 dark:text-slate-200">{userRole}</strong>) or account permissions do not grant access to this module.
          </p>
          {requiredPermission && (
            <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] text-[11px] font-mono text-slate-600 dark:text-slate-300">
              Required Permission: <span className="font-bold text-[#00B8B0]">{requiredPermission}</span>
            </div>
          )}
        </div>

        {syncMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold ${
              syncMsg.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-100 dark:bg-[#061B2C] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#24566B]'
            }`}
          >
            {syncMsg.text}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            onClick={handleSyncPermissions}
            disabled={syncing}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00B8B0]/15 hover:bg-[#00B8B0] text-[#00B8B0] hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
            title="Check if permissions were recently granted by administrator"
          >
            <LuRefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync Permissions'}</span>
          </button>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#24566B] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#061B2C] text-xs font-bold transition-all cursor-pointer"
          >
            <LuArrowLeft size={16} />
            Go Back
          </button>
          <button
            onClick={handleReturn}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white text-xs font-bold shadow-md shadow-[#00B8B0]/25 hover:shadow-lg transition-all cursor-pointer"
          >
            <LuHome size={16} />
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
