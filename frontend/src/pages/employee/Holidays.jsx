import React, { useState, useEffect } from 'react';
import { LuCalendarDays, LuRefreshCw, LuPartyPopper, LuInfo, LuShieldCheck, LuFilter, LuDownload } from 'react-icons/lu';
import { getHolidays } from '../../services/holidayApi';
import { formatDate } from '../../utils/dateUtils';

const Holidays = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedScope, setSelectedScope] = useState('ALL');
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);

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
      const params = {};
      if (selectedCategory !== 'ALL') params.category = selectedCategory;
      if (selectedScope !== 'ALL') params.scope = selectedScope;

      const res = await getHolidays(year, params);
      const items = res?.data?.data || res?.data || [];
      setHolidays(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error('Error loading employee holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays(selectedYear);
  }, [selectedYear, selectedCategory, selectedScope]);

  const parseDayMonth = (dateStr) => {
    if (!dateStr) return { day: '--', month: '---' };
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { day: '--', month: '---' };
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('default', { month: 'short' }).toUpperCase();
    return { day, month };
  };

  const exportHolidaysCSV = () => {
    if (holidays.length === 0) {
      alert('No holidays to export');
      return;
    }
    const headers = ['Holiday Name', 'Date (DD-MM-YYYY)', 'Day of Week', 'Category', 'Scope'];
    const rows = holidays.map((h) => [
      `"${h.name || ''}"`,
      `"${formatDate(h.holiday_date || h.date)}"`,
      `"${h.day_name || ''}"`,
      `"${h.category || h.type || 'Public Holiday'}"`,
      `"${h.scope || 'National'}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Company_Holidays_${selectedYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight flex items-center gap-2.5">
            <LuPartyPopper className="text-[#00B8B0] dark:text-[#19D8E5]" size={24} />
            Company & International Holiday Calendar
          </h1>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-0.5">
            Official annual company holidays, Gujarat regional festivals, and verified International
            Observances.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={exportHolidaysCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#082B40] border border-[#D2E4EE] dark:border-[#24566B] rounded-xl text-xs font-bold text-slate-700 dark:text-[#F8FAFC] hover:border-emerald-500 transition shadow-xs"
          >
            <LuDownload size={14} className="text-emerald-500" />
            <span>Export CSV</span>
          </button>
          {/* Year Selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-[#082B40] border border-[#D2E4EE] dark:border-[#24566B] px-3.5 py-2 rounded-xl shadow-xs">
            <LuCalendarDays size={15} className="text-[#53758A] dark:text-[#A9C4D5]" />
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
              Calendar Year:
            </span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="bg-transparent text-xs font-bold text-[#082B40] dark:text-white outline-none cursor-pointer pr-1"
            >
              {yearOptions.map((y) => (
                <option
                  key={y}
                  value={y}
                  className="dark:bg-[#082B40] text-[#082B40] dark:text-white"
                >
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Attendance Policy Clarification Card */}
      <div className="p-3.5 bg-[#00B8B0]/10 dark:bg-[#082B40]/70 border border-[#00B8B0]/25 dark:border-[#24566B] rounded-2xl flex items-start sm:items-center gap-3 text-xs text-[#082B40] dark:text-[#A9C4D5]">
        <LuInfo size={18} className="text-[#00B8B0] shrink-0 mt-0.5 sm:mt-0" />
        <div>
          <span className="font-bold">Official Company Policy:</span> Statutory public holidays and
          approved company holidays waive attendance requirements. International Observances (such
          as World Environment Day or International Women's Day) are informational observances
          celebrated globally.
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 app-card p-3 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#53758A] dark:text-[#A9C4D5] flex items-center gap-1">
            <LuFilter size={13} /> Filter:
          </span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0B3047] border border-[#D2E4EE] dark:border-[#24566B] rounded-lg text-[#082B40] dark:text-white font-semibold focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Public Holiday">Public Holidays</option>
            <option value="National Holiday">National Holidays</option>
            <option value="Regional and State Holidays">Regional / State (Gujarat)</option>
            <option value="Company Holiday">Company Approved Days Off</option>
            <option value="International Observance">International Observances</option>
          </select>

          <select
            value={selectedScope}
            onChange={(e) => setSelectedScope(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0B3047] border border-[#D2E4EE] dark:border-[#24566B] rounded-lg text-[#082B40] dark:text-white font-semibold focus:outline-none"
          >
            <option value="ALL">All Jurisdictions</option>
            <option value="State / Province">Gujarat Region</option>
            <option value="Country">National (India)</option>
            <option value="Global / International">Global / International</option>
            <option value="Company">Company</option>
          </select>
        </div>

        <div className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
          Showing{' '}
          <span className="text-[#00B8B0] dark:text-[#19D8E5] font-bold">{holidays.length}</span>{' '}
          verified dates
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
          <LuRefreshCw size={18} className="animate-spin text-[#00B8B0]" />
          Loading {selectedYear} holidays & observances...
        </div>
      ) : holidays.length === 0 ? (
        <div className="py-16 app-card text-center text-[#53758A] dark:text-[#A9C4D5] text-xs p-8">
          No calendar dates listed for year {selectedYear} matching filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {holidays.map((h) => {
            const { day, month } = parseDayMonth(h.holiday_date || h.date);
            const isObservance =
              h.category === 'International Observance' || h.type === 'International Observance';
            const isCompany = h.source === 'company' || h.is_custom;

            return (
              <div
                key={h.id || h.name + (h.holiday_date || h.date)}
                className="app-card p-4 flex flex-col justify-between hover:border-[#00B8B0]/50"
              >
                <div className="flex items-start gap-3.5">
                  {/* Date Badge */}
                  <div className="w-12 h-12 rounded-xl border border-[#00B8B0]/30 bg-[#00B8B0]/15 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs font-black text-[#00B8B0] dark:text-[#19D8E5] leading-none">
                      {day}
                    </span>
                    <span className="text-[9px] font-bold text-[#00B8B0]/80 dark:text-[#19D8E5]/80 uppercase leading-none mt-0.5">
                      {month}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                      {h.name}
                    </h3>
                    <div className="text-[11px] font-semibold text-[#00B8B0] dark:text-[#19D8E5] mt-0.5">
                      {formatDate(h.holiday_date || h.date)} {h.day_name ? `• ${h.day_name}` : ''}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {h.description || 'Statutory holiday'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold ${
                      isObservance
                        ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                        : isCompany
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {h.category || h.type}
                  </span>

                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <LuShieldCheck size={12} /> Verified
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Holidays;
