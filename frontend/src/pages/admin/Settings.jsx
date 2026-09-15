import React, { useState, useEffect } from 'react';
import { Save, Building, Clock, CheckCircle2 } from 'lucide-react';
import { getSettings, updateSettings } from '../../services/admin/adminService';

const Settings = () => {
  const [settings, setSettings] = useState({
    COMPANY_NAME: 'Smart HRM Global Inc.',
    OFFICE_START_TIME: '09:00 AM',
    GRACE_PERIOD_MINS: '15',
    CUTOFF_ABSENT_TIME: '10:00 AM',
    HALF_DAY_TIME: '01:00 PM',
    AI_INSIGHTS_ENABLED: 'true'
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getSettings();
        if (res?.data && Array.isArray(res.data)) {
          const map = {};
          res.data.forEach((s) => {
            map[s.setting_key] = s.setting_value;
          });
          setSettings((prev) => ({ ...prev, ...map }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = Object.keys(settings).map((k) => ({
        setting_key: k,
        setting_value: settings[k]
      }));
      await updateSettings(payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to update settings');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            System Settings & Policies
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure organization corporate details, automated attendance rules, grace periods, and AI thresholds.
          </p>
        </div>
        <button
          onClick={handleSave}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
        >
          <Save size={16} /> Save Changes
        </button>
      </div>

      {saved && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-pop-in">
          <CheckCircle2 size={16} />
          <span>Configuration parameters updated successfully across the platform!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Info */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
            <Building size={18} className="text-blue-600" />
            <span>Company Identity & Branding</span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Company Legal Name
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                value={settings.COMPANY_NAME}
                onChange={(e) => setSettings({ ...settings, COMPANY_NAME: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Support Email
              </label>
              <input
                type="email"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                defaultValue="hr-support@smarthrm.com"
              />
            </div>
          </div>
        </div>

        {/* Attendance Timing Policies */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
            <Clock size={18} className="text-amber-500" />
            <span>Automatic Attendance Engine Rules</span>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Official Office Start
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={settings.OFFICE_START_TIME}
                  onChange={(e) => setSettings({ ...settings, OFFICE_START_TIME: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Grace Period (Mins)
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={settings.GRACE_PERIOD_MINS}
                  onChange={(e) => setSettings({ ...settings, GRACE_PERIOD_MINS: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Absent Cut-Off Time
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={settings.CUTOFF_ABSENT_TIME}
                  onChange={(e) => setSettings({ ...settings, CUTOFF_ABSENT_TIME: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Half-Day Time
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
                  value={settings.HALF_DAY_TIME}
                  onChange={(e) => setSettings({ ...settings, HALF_DAY_TIME: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
