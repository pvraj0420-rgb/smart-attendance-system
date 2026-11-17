import React from 'react';
import { LuInfo, LuSparkles } from 'react-icons/lu';

const AttendanceInsights = ({ data }) => {
    const growthVal = data?.growth?.value || '0%';
    const growthText = data?.growth?.text || 'Analyzing attendance adherence';
    const lateVal = data?.late?.value || '0%';
    const lateText = data?.late?.text || 'Punctuality status normal';
    const wfhVal = data?.wfh?.value || '0%';
    const wfhText = data?.wfh?.text || 'Remote punch rec';
    const sparkNote = data?.sparkNote || 'Live AI Attendance Engine active.';

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Attendance Insights</h3>
                <LuInfo size={16} className="text-slate-400" />
            </div>

            <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div className="text-base font-extrabold text-emerald-500">{growthVal}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
                            {growthText}
                        </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div className="text-base font-extrabold text-rose-500">{lateVal}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
                            {lateText}
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="text-base font-extrabold text-cyan-500">{wfhVal}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
                        {wfhText}
                    </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 flex items-start gap-2.5">
                    <LuSparkles size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <div>
                        <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
                            Live AI Diagnostics
                        </div>
                        <div className="text-[11px] text-amber-800 dark:text-amber-400 mt-0.5 leading-snug">
                            {sparkNote}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceInsights;

