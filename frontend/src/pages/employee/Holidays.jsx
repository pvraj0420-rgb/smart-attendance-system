import React, { useState, useEffect } from 'react';
import { CalendarDays, RefreshCw, PartyPopper } from 'lucide-react';
import { getHolidays } from '../../services/holidayApi';

const Holidays = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);

  const yearOptions = [
    currentYear - 2,
    currentYear - 1,
    currentYear,
    currentYear + 1,
    currentYear + 2,
    currentYear + 3,
    currentYear + 4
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
      console.error('Error loading employee holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays(selectedYear);
  }, [selectedYear]);

  const parseDayMonth = (dateStr) => {
    if (!dateStr) return { day: '--', month: '---' };
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { day: '--', month: '---' };
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('default', { month: 'short' }).toUpperCase();
    return { day, month };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <PartyPopper className="text-blue-600" size={24} />
            Company Holiday Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Upcoming national, gazetted and corporate holidays for the selected calendar year.
          </p>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-xs self-start sm:self-auto">
          <CalendarDays size={15} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Year:</span>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="bg-transparent text-xs font-bold text-slate-800 dark:text-white outline-none cursor-pointer pr-1"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
          <RefreshCw size={18} className="animate-spin text-blue-600" /> Loading {selectedYear} holidays...
        </div>
      ) : holidays.length === 0 ? (
        <div className="py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
          No holidays listed for year {selectedYear}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {holidays.map((h) => {
            const { day, month } = parseDayMonth(h.holiday_date || h.date);
            const isCompany = h.source === 'company' || h.is_custom;
            return (
              <div
                key={h.id || h.name + (h.holiday_date || h.date)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex flex-col items-center justify-center shrink-0">
                  <span className="text-base font-extrabold text-blue-600 dark:text-blue-400 leading-none">
                    {h.day || day}
                  </span>
                  <span className="text-[9px] font-bold text-blue-400 dark:text-blue-300 uppercase leading-none mt-0.5">
                    {h.month || month}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    {h.name}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      isCompany ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    }`}>
                      {isCompany ? 'Company Custom' : (h.type || 'Public Holiday')}
                    </span>
                    {h.day_name && <span className="text-[11px] text-slate-400">{h.day_name}</span>}
                    <span className="text-[11px] text-slate-400">{h.holiday_date || h.date}</span>
                  </div>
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
