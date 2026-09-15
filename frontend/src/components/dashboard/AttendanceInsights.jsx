import React from 'react';
import { Info, Sparkles } from 'lucide-react';

const AttendanceInsights = ({ data }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Attendance Insights</h3>
        <Info size={16} className="text-slate-400" />
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="text-base font-extrabold text-emerald-500">{data.growth.value}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
              {data.growth.text}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="text-base font-extrabold text-rose-500">{data.late.value}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
              {data.late.text}
            </div>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="text-base font-extrabold text-cyan-500">{data.wfh.value}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
            {data.wfh.text}
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 flex items-start gap-2.5">
          <Sparkles size={16} className="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
              Great Progress!
            </div>
            <div className="text-[11px] text-amber-800 dark:text-amber-400 mt-0.5 leading-snug">
              Your team attendance is 12.5% better than last month.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceInsights;
