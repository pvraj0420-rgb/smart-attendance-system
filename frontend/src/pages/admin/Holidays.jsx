import React, { useState, useEffect } from 'react';
import { LuPartyPopper, LuCalendarDays, LuPlus, LuTrash2, LuX, LuRefreshCw, LuGlobe, LuPen as LuEdit2, LuDownload, LuCircleCheck as LuCheckCircle2, LuFileSpreadsheet, LuUpload } from 'react-icons/lu';
import {
  getHolidays,
  createCustomHoliday,
  updateHoliday,
  deleteHoliday,
  syncHolidays,
} from '../../services/holidayApi';
import { bulkImportHolidays } from '../../services/admin/adminService';
import { exportToExcel, exportToCSV } from '../../utils/excelHelper';
import BulkImportModal from '../../components/common/BulkImportModal';
import { formatDate } from '../../utils/dateUtils';

const Holidays = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [toastMsg, setToastMsg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    holiday_date: '',
    type: 'Company Holiday',
    description: '',
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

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

  const openCreateModal = () => {
    setEditingHoliday(null);
    setFormData({ name: '', holiday_date: '', type: 'Company Holiday', description: '' });
    setModalOpen(true);
  };

  const openEditModal = (h) => {
    setEditingHoliday(h);
    setFormData({
      name: h.name || '',
      holiday_date: h.holiday_date || h.date || '',
      type: h.type || 'Company Holiday',
      description: h.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingHoliday && editingHoliday.id) {
        await updateHoliday(editingHoliday.id, formData);
        showToast(`Holiday '${formData.name}' updated successfully!`);
      } else {
        await createCustomHoliday(formData);
        showToast(`Holiday '${formData.name}' added successfully!`);
      }
      setModalOpen(false);
      setEditingHoliday(null);
      setFormData({ name: '', holiday_date: '', type: 'Company Holiday', description: '' });
      fetchHolidays(selectedYear);
    } catch (err) {
      console.error('Error saving holiday:', err);
      alert(err.response?.data?.message || 'Failed to save holiday');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete holiday record '${name || ''}'?`)) {
      try {
        await deleteHoliday(id);
        showToast('Holiday deleted successfully!');
        fetchHolidays(selectedYear);
      } catch (err) {
        console.error('Error deleting holiday:', err);
        alert(err.response?.data?.message || 'Failed to delete holiday');
      }
    }
  };

  const exportHolidays = (format = 'xlsx') => {
    if (holidays.length === 0) {
      alert(`No holidays to export for year ${selectedYear}`);
      return;
    }

    const exportData = holidays.map((h) => ({
      'Holiday Name': h.name || '',
      'Date': formatDate(h.holiday_date || h.date),
      'Day of Week': h.day_name || '',
      'Category': h.type || 'Public Holiday',
      'Source': h.source === 'company' || h.is_custom ? 'Company Custom' : 'Government / Statutory',
      'Description': h.description || '',
    }));

    if (format === 'csv') {
      exportToCSV(exportData, `Holidays_Calendar_${selectedYear}`);
    } else {
      exportToExcel(exportData, `Holidays_Calendar_${selectedYear}`, 'Holidays');
    }
    showToast(`Exported holidays as ${format.toUpperCase()}`);
  };

  const handleBulkImport = async (parsedData) => {
    const res = await bulkImportHolidays(parsedData);
    showToast(`Imported ${res?.count || parsedData.length} holidays successfully!`);
    fetchHolidays(selectedYear);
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
            <LuPartyPopper className="text-[#00B8B0]" size={24} />
            Permanent Automatic Holiday Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#A9C4D5] mt-0.5">
            Synchronized calendar & custom corporate holidays. Attendance rules automatically adjust for these dates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Year Selector Dropdown */}
          <div className="h-9 px-3.5 app-card rounded-xl inline-flex items-center justify-center gap-1.5 shadow-xs shrink-0">
            <LuCalendarDays size={15} className="text-[#00B8B0] shrink-0" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-1 py-0 h-full border-0 leading-none select-none"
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

          {/* Export Excel Button */}
          <button
            onClick={() => exportHolidays('xlsx')}
            className="h-9 px-3.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
            title="Export holidays to Excel (.xlsx)"
          >
            <LuFileSpreadsheet size={15} className="text-emerald-500 shrink-0" />
            <span>Export Excel</span>
          </button>

          {/* Export CSV Button */}
          <button
            onClick={() => exportHolidays('csv')}
            className="h-9 px-3.5 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
            title="Export holidays to CSV"
          >
            <LuFileSpreadsheet size={15} className="text-[#00B8B0] shrink-0" />
            <span>Export CSV</span>
          </button>

          {/* Bulk Import Button */}
          <button
            onClick={() => setImportModalOpen(true)}
            className="h-9 px-3.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
            title="Bulk Import Holidays from Excel or CSV"
          >
            <LuUpload size={15} className="shrink-0" />
            <span>Bulk Import</span>
          </button>

          {/* Sync Live Button */}
          <button
            onClick={handleSyncLive}
            disabled={syncing}
            className="h-9 px-3.5 app-card hover:border-[#00B8B0] text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition disabled:opacity-50 cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs shrink-0"
            title="Sync live statutory holidays"
          >
            <LuRefreshCw size={15} className={`text-[#00B8B0] shrink-0 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Provider'}</span>
          </button>

          {/* Add Custom Holiday Button */}
          <button
            onClick={openCreateModal}
            className="h-9 px-3.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 transition active:scale-95 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <LuPlus size={15} className="shrink-0" />
            <span>Add Holiday</span>
          </button>
        </div>
      </div>

      {/* Sync / Status Toast Alert */}
      {feedbackMessage && (
        <div className="p-3 bg-[#00B8B0]/10 border border-[#00B8B0]/30 rounded-xl text-xs font-medium text-[#061B2C] dark:text-[#19D8E5] flex items-center gap-2 animate-fade-in">
          <LuGlobe size={15} className="text-[#00B8B0]" />
          {feedbackMessage}
        </div>
      )}

      {/* Holidays Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
          <LuRefreshCw size={18} className="animate-spin text-[#00B8B0]" /> Loading {selectedYear} holidays...
        </div>
      ) : holidays.length === 0 ? (
        <div className="py-12 app-card text-center text-slate-400 text-xs">
          No holidays found for year {selectedYear}. Click "Sync Provider" to fetch statutory holidays.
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
                      <span className="text-[11px] text-slate-400">{formatDate(h.holiday_date || h.date)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {h.id && (
                    <>
                      <button
                        onClick={() => openEditModal(h)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-[#00B8B0] hover:bg-[#00B8B0]/10 transition"
                        title="Edit Holiday"
                      >
                        <LuEdit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(h.id, h.name)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition"
                        title="Delete Holiday"
                      >
                        <LuTrash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Holiday Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-[#061B2C]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => {
            setModalOpen(false);
            setEditingHoliday(null);
          }}
        >
          <div
            className="app-card p-6 w-full max-w-md shadow-2xl relative animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#24566B]/50">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {editingHoliday ? 'Edit Holiday Record' : 'Add Custom Holiday'}
              </h3>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setEditingHoliday(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-[#19D8E5] transition"
              >
                <LuX size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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
                  onClick={() => {
                    setModalOpen(false);
                    setEditingHoliday(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-[#A9C4D5] hover:bg-slate-100 dark:hover:bg-[#061B2C] rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md shadow-[#00B8B0]/20 transition"
                >
                  {editingHoliday ? 'Update Holiday' : 'Save Holiday'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Holidays Calendar"
        templateColumns={['name', 'date', 'type', 'description']}
        sampleData={[
          {
            name: 'Republic Day',
            date: `${selectedYear}-01-26`,
            type: 'Public Holiday',
            description: 'National holiday commemorating the Constitution',
          },
          {
            name: 'Independence Day',
            date: `${selectedYear}-08-15`,
            type: 'Public Holiday',
            description: 'Celebration of Indian Independence',
          },
          {
            name: 'Gandhi Jayanti',
            date: `${selectedYear}-10-02`,
            type: 'Public Holiday',
            description: 'Mahatma Gandhi Birthday',
          },
          {
            name: 'Company Annual Foundation Day',
            date: `${selectedYear}-11-15`,
            type: 'Company Holiday',
            description: 'Annual organization celebration day off',
          },
        ]}
        onImport={handleBulkImport}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 dark:border-slate-200 text-xs font-semibold animate-fade-in">
          <LuCheckCircle2 size={16} className="text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default Holidays;
