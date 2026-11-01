import React from 'react';
import { Info, Sparkles } from 'lucide-react';

const AttendanceInsights = ({ data }) => {
  const growthVal = data?.growth?.value || '0%';
  const growthText = data?.growth?.text || 'Analyzing attendance adherence';
  const lateVal = data?.late?.value || '0%';
  const lateText = data?.late?.text || 'Punctuality status normal';
  const wfhVal = data?.wfh?.value || '0%';
  const wfhText = data?.wfh?.text || 'Remote punch records';
  const sparkNote = data?.sparkNote || 'Live AI Attendance Engine active.';

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Attendance Insights
        </h3>
        <Info size={16} className="text-[#00B8B0]" />
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-slate-50 dark:bg-[#061B2C]/50 p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50">
            <div className="text-base font-black text-emerald-500">{growthVal}</div>
            <div className="text-[11px] text-slate-500 dark:text-[#A9C4D5] font-medium leading-tight mt-1">
              {growthText}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#061B2C]/50 p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50">
            <div className="text-base font-black text-rose-500">{lateVal}</div>
            <div className="text-[11px] text-slate-500 dark:text-[#A9C4D5] font-medium leading-tight mt-1">
              {lateText}
            </div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#061B2C]/50 p-3 rounded-xl border border-slate-100 dark:border-[#24566B]/50">
          <div className="text-base font-black text-[#19D8E5]">{wfhVal}</div>
          <div className="text-[11px] text-slate-500 dark:text-[#A9C4D5] font-medium leading-tight mt-1">
            {wfhText}
          </div>
        </div>

        <div className="bg-[#00B8B0]/10 border border-[#00B8B0]/30 rounded-xl p-3 flex items-start gap-2.5">
          <Sparkles size={16} className="text-[#00B8B0] shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-[#061B2C] dark:text-[#19D8E5]">
              Live Diagnostics
            </div>
            <div className="text-[11px] text-slate-600 dark:text-[#A9C4D5] mt-0.5 leading-snug">
              {sparkNote}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceInsights;
