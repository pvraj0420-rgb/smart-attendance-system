import React, { useState, useEffect } from 'react';
import { Timer, Clock, Plus, Users, X } from 'lucide-react';
import { getShifts, createShift } from '../../services/admin/adminService';

const Shifts = () => {
  const [shifts, setShifts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Morning',
    start_time: '09:00:00',
    end_time: '18:00:00',
    grace_minutes: 15,
    half_day_time: '13:00:00',
    absent_cutoff_time: '10:00:00',
  });

  const fetchShifts = async () => {
    try {
      const res = await getShifts();
      if (res?.data) setShifts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createShift(formData);
      setModalOpen(false);
      setFormData({
        name: '',
        type: 'Morning',
        start_time: '09:00:00',
        end_time: '18:00:00',
        grace_minutes: 15,
        half_day_time: '13:00:00',
        absent_cutoff_time: '10:00:00',
      });
      fetchShifts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Shift Management & Timings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Define shift schedules, grace periods before late marking, half-day cut-offs, and absent
            thresholds.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
        >
          <Plus size={16} /> Create Shift
        </button>
      </div>

      {/* Shifts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {shifts.map((s) => (
          <div
            key={s.id}
            className="app-card p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center font-bold">
                    <Timer size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {s.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-400">Type: {s.type}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {s.status}
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-[#082B40] border border-slate-100 dark:border-[#24566B] p-3 rounded-xl text-xs space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Shift Hours:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {s.start_time} - {s.end_time}
                  </span>
                </div>
                <div className="flex justify-between text-amber-600 dark:text-amber-400">
                  <span>Late Grace Period:</span>
                  <span className="font-extrabold">{s.grace_minutes} Mins</span>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-400">
                  <span>Absent Cut-Off:</span>
                  <span className="font-extrabold">{s.absent_cutoff_time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Half-Day Cut-Off:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {s.half_day_time}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#24566B]/60 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                <Users size={14} className="text-[#00B8B0]" />
                <span>{s.assigned_employees} Employees Assigned</span>
              </div>
              <button className="px-2.5 py-1 text-[11px] font-bold text-[#00B8B0] hover:bg-[#00B8B0]/10 rounded-lg transition">
                Edit Rules
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Shift Modal */}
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
                Add Shift Schedule
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Shift Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard Day Shift"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="09:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="18:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Grace Mins (Late)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.grace_minutes}
                    onChange={(e) =>
                      setFormData({ ...formData, grace_minutes: parseInt(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Absent Cut-off
                  </label>
                  <input
                    type="text"
                    placeholder="10:00:00"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                    value={formData.absent_cutoff_time}
                    onChange={(e) =>
                      setFormData({ ...formData, absent_cutoff_time: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#082B40] rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition"
                >
                  Save Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shifts;
