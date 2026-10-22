import React, { useState, useEffect } from 'react';
import { PartyPopper, CalendarDays, Plus, Trash2, X, RefreshCw, Globe } from 'lucide-react';
import {
  getHolidays,
  createCustomHoliday,
  deleteHoliday,
  syncHolidays,
} from '../../services/holidayApi';

const Holidays = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    holiday_date: '',
    type: 'Company Holiday',
    description: '',
  });

  const yearOptions = [
    currentYear - 2,
    currentYear - 1,
    currentYear,
    currentYear + 1,
    currentYear + 2,
    currentYear + 3,
    currentYear + 4,
  ];

  const fetchHolidays = async (year = selectedYear) => {
    try {
      setLoading(true);
      const res = await getHolidays(year);
      if (res?.data?.data) {
        setHolidays(res.data.data);
      } else if (Array.isArray(res?.data)) {
        setHolidays(res.data);
      }
    } catch (err) {
      console.error('Error loading holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays(selectedYear);
  }, [selectedYear]);

  const handleSyncLive = async () => {
    try {
      setSyncing(true);
      setFeedbackMessage('');
      const res = await syncHolidays(selectedYear);
      setFeedbackMessage(res?.data?.message || `Successfully synced holidays for ${selectedYear}`);
      await fetchHolidays(selectedYear);
      setTimeout(() => setFeedbackMessage(''), 4000);
    } catch (err) {
      console.error('Error syncing holidays:', err);
      setFeedbackMessage('Sync failed. Using cached holidays.');
      setTimeout(() => setFeedbackMessage(''), 4000);
    } finally {
      setSyncing(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCustomHoliday(formData);
      setModalOpen(false);
      setFormData({ name: '', holiday_date: '', type: 'Company Holiday', description: '' });
      fetchHolidays(selectedYear);
    } catch (err) {
      console.error('Error creating holiday:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this holiday record?')) {
      try {
        await deleteHoliday(id);
        fetchHolidays(selectedYear);
      } catch (err) {
        console.error('Error deleting holiday:', err);
      }
    }
  };

  const parseDayMonth = (dateStr) => {
    if (!dateStr) return { day: '15', month: 'MAY' };
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { day: '15', month: 'MAY' };
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('default', { month: 'short' }).toUpperCase();
    return { day, month };
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <PartyPopper className="text-[#00B8B0]" size={24} />
            Permanent Automatic Holiday Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A9C4D5] mt-0.5">
            Synchronized calendar & custom corporate holidays. Attendance rules automatically adjust
            for these dates.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Year Selector Dropdown */}
          <div className="flex items-center gap-1.5 app-card px-3 py-1.5">
            <CalendarDays size={14} className="text-[#00B8B0]" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option
                  key={y}
                  value={y}
                  className="dark:bg-[#082B40] text-slate-900 dark:text-white"
                >
                  Year {y}
                </option>
              ))}
            </select>
          </div>

          {/* Sync Live Button */}
          <button
            onClick={handleSyncLive}
            disabled={syncing}
            className="flex items-center gap-1.5 px-3 py-1.5 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] text-xs font-bold transition disabled:opacity-50"
          >
            <RefreshCw size={13} className={`text-[#00B8B0] ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Provider'}</span>
          </button>

          {/* Add Custom Holiday Button */}
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition active:scale-95"
          >
            <Plus size={15} />
            <span>Add Holiday</span>
          </button>
        </div>
      </div>

      {/* Sync / Status Toast Alert */}
      {feedbackMessage && (
        <div className="p-3 bg-[#00B8B0]/10 border border-[#00B8B0]/30 rounded-xl text-xs font-medium text-[#061B2C] dark:text-[#19D8E5] flex items-center gap-2 animate-fade-in">
          <Globe size={15} className="text-[#00B8B0]" />
          {feedbackMessage}
        </div>
      )}

      {/* Holidays Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
          <RefreshCw size={18} className="animate-spin text-[#00B8B0]" /> Loading {selectedYear}{' '}
          holidays...
        </div>
      ) : holidays.length === 0 ? (
        <div className="py-12 app-card text-center text-slate-400 text-xs">
          No holidays found for year {selectedYear}. Click "Sync Provider" to fetch statutory
          holidays.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {holidays.map((h) => {
            const { day, month } = parseDayMonth(h.holiday_date || h.date);
            const isCompany = h.source === 'company' || h.is_custom;
            return (
              <div
                key={h.id || h.name + (h.holiday_date || h.date)}
                className="app-card p-5 flex items-center justify-between hover:border-[#00B8B0]/50 transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#00B8B0]/15 border border-[#00B8B0]/30 flex flex-col items-center justify-center shrink-0">
                    <span className="text-base font-extrabold text-[#00B8B0] dark:text-[#19D8E5] leading-none">
                      {h.day || day}
                    </span>
                    <span className="text-[9px] font-bold text-[#00B8B0]/80 dark:text-[#19D8E5]/80 uppercase leading-none mt-0.5">
                      {h.month || month}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {h.name}
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-[#A9C4D5] mt-1 flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isCompany
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                            : 'bg-[#00B8B0]/10 text-[#00B8B0] dark:text-[#19D8E5] border border-[#00B8B0]/30'
                        }`}
                      >
                        {isCompany ? 'Company Custom' : h.type || 'Public Holiday'}
                      </span>
                      {h.day_name && (
                        <span className="text-[11px] text-slate-400">{h.day_name}</span>
                      )}
                      <span className="text-[11px] text-slate-400">{h.holiday_date || h.date}</span>
                    </div>
                  </div>
                </div>
                {h.id && (
                  <button
                    onClick={() => handleDelete(h.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition"
                    title="Delete Holiday"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Holiday Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#24566B]/50">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Add Custom Holiday
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Holiday Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual Company Foundation Day"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Holiday Date
                </label>
                <input
                  type="date"
                  required
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.holiday_date}
                  onChange={(e) => setFormData({ ...formData, holiday_date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-[#061B2C] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/40 focus:border-[#00B8B0] text-slate-900 dark:text-white"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Company Holiday" className="dark:bg-[#082B40]">
                    Company Holiday
                  </option>
                  <option value="National Holiday" className="dark:bg-[#082B40]">
                    National Holiday
                  </option>
                  <option value="Religious Holiday" className="dark:bg-[#082B40]">
                    Religious Holiday
                  </option>
                  <option value="Optional Holiday" className="dark:bg-[#082B40]">
                    Optional Holiday
                  </option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-[#24566B]/50">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md shadow-[#00B8B0]/20 transition"
                >
                  Save Holiday
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Holidays;
