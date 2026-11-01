import React, { useState, useEffect } from 'react';
import { TerminalSquare, ShieldAlert, Download, CheckCircle2 } from 'lucide-react';
import { getAuditLogs, getLoginLogs } from '../../services/admin/adminService';

const AuditLogs = () => {
  const [activeTab, setActiveTab] = useState('AUDIT');
  const [auditLogs, setAuditLogs] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const [aRes, lRes] = await Promise.all([getAuditLogs(), getLoginLogs()]);
        if (aRes?.data) setAuditLogs(aRes.data);
        if (lRes?.data) setLoginLogs(lRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  const exportLogsCSV = () => {
    if (activeTab === 'AUDIT') {
      if (auditLogs.length === 0) {
        alert('No audit logs to export');
        return;
      }
      const headers = ['Timestamp', 'Actor', 'Action', 'Module', 'Description', 'IP Address'];
      const rows = auditLogs.map((log) => [
        `"${log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}"`,
        `"${log.user_name || 'System Admin'}"`,
        `"${log.action || ''}"`,
        `"${log.module || ''}"`,
        `"${(log.description || '').replace(/"/g, '""')}"`,
        `"${log.ip_address || ''}"`,
      ]);
      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Security_Audit_Trails_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Downloaded Security_Audit_Trails.csv');
    } else {
      if (loginLogs.length === 0) {
        alert('No login logs to export');
        return;
      }
      const headers = ['Login Time', 'User Account', 'Email', 'IP Address', 'Device Information', 'Status'];
      const rows = loginLogs.map((log) => [
        `"${log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}"`,
        `"${log.user?.name || 'User'}"`,
        `"${log.user?.email || ''}"`,
        `"${log.ip_address || ''}"`,
        `"${(log.device_information || '').replace(/"/g, '""')}"`,
        `"${log.login_status || ''}"`,
      ]);
      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Login_History_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Downloaded Login_History.csv');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Security & System Audit Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable compliance trails recording employee punches, manual overrides, logins, and permission changes.
          </p>
        </div>
        <button
          onClick={exportLogsCSV}
          className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
        >
          <Download size={16} className="text-emerald-500" />
          <span>Export {activeTab === 'AUDIT' ? 'Audit' : 'Login'} Logs</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'AUDIT'
              ? 'bg-[#00B8B0] text-white shadow-xs'
              : 'app-card text-slate-700 dark:text-slate-300 hover:text-[#00B8B0]'
          }`}
        >
          Activity Audit Trails ({auditLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('LOGIN')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'LOGIN'
              ? 'bg-[#00B8B0] text-white shadow-xs'
              : 'app-card text-slate-700 dark:text-slate-300 hover:text-[#00B8B0]'
          }`}
        >
          Login History & IP Logs ({loginLogs.length})
        </button>
      </div>

      {/* Table */}
      <div className="app-card p-5 shadow-sm overflow-x-auto">
        {activeTab === 'AUDIT' ? (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-[#24566B]">
                <th className="pb-3.5 font-semibold text-left">Timestamp</th>
                <th className="pb-3.5 font-semibold text-left">Actor</th>
                <th className="pb-3.5 font-semibold text-center">Action</th>
                <th className="pb-3.5 font-semibold text-center">Module</th>
                <th className="pb-3.5 font-semibold text-left">Description</th>
                <th className="pb-3.5 font-semibold text-center">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/60">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                    No activity audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/60 dark:hover:bg-[#082B40]/40 transition"
                  >
                    <td className="py-3.5 align-middle text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                    </td>
                    <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white">
                      {log.user_name || 'System Admin'}
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-[#0B3047] text-slate-600 dark:text-slate-300">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 align-middle text-center font-medium text-slate-700 dark:text-slate-300">
                      {log.module}
                    </td>
                    <td className="py-3.5 align-middle text-slate-600 dark:text-slate-400 max-w-[280px] truncate">
                      {log.description}
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <code className="text-[#00B8B0] font-mono text-[11px] bg-[#00B8B0]/10 px-2 py-0.5 rounded">
                        {log.ip_address}
                      </code>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-[#24566B]">
                <th className="pb-3.5 font-semibold text-left">Login Time</th>
                <th className="pb-3.5 font-semibold text-left">User Account</th>
                <th className="pb-3.5 font-semibold text-center">IP Address</th>
                <th className="pb-3.5 font-semibold text-left">Device / Browser</th>
                <th className="pb-3.5 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/60">
              {loginLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                    No login logs available.
                  </td>
                </tr>
              ) : (
                loginLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/60 dark:hover:bg-[#082B40]/40 transition"
                  >
                    <td className="py-3.5 align-middle text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                    </td>
                    <td className="py-3.5 align-middle font-bold text-slate-900 dark:text-white">
                      {log.user?.name || 'User'} ({log.user?.email || 'emp@example.com'})
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <code className="text-[#00B8B0] font-mono text-[11px] bg-[#00B8B0]/10 px-2 py-0.5 rounded">
                        {log.ip_address}
                      </code>
                    </td>
                    <td className="py-3.5 align-middle text-slate-500 dark:text-slate-400">
                      {log.device_information}
                    </td>
                    <td className="py-3.5 align-middle text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        {log.login_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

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

export default AuditLogs;
