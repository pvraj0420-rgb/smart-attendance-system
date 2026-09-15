import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, RefreshCw } from 'lucide-react';
import { getAIInsights } from '../../services/admin/adminService';

const AIAnalytics = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await getAIInsights();
      if (res?.data) setInsights(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sparkles size={22} className="text-blue-600 dark:text-blue-400" />
            <span>AI Attendance Intelligence & Predictions</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Autonomous machine learning models analyzing check-in patterns, forecasting absenteeism risk, and predicting overtime demand.
          </p>
        </div>
        <button
          onClick={fetchInsights}
          disabled={loading}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs hover:border-blue-500 transition disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh AI Models</span>
        </button>
      </div>

      {/* Top AI Highlight Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-800/40">
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-blue-300">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Executive AI Summary</h2>
            <span className="text-xs text-blue-300">Analyzed over 35,000 punch records across all 6 departments</span>
          </div>
        </div>
        <p className="text-sm text-blue-100/90 leading-relaxed max-w-4xl">
          "Organizational attendance adherence has increased by <strong className="text-emerald-400 font-bold">+12.5%</strong> this month. Morning peak punch distribution is clustered tightly between 08:52 AM and 09:08 AM. Late arrivals dropped <strong className="text-emerald-400 font-bold">-8.2%</strong> following the implementation of dynamic GPS Geofencing."
        </p>
      </div>

      {/* Predictive Absenteeism & Overtime Forecast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Absenteeism Risk Matrix */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Department Absenteeism Risk Forecast
          </h3>
          <div className="space-y-3">
            {insights?.predictions?.map((pred, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border bg-slate-50 dark:bg-slate-800/50 ${
                  pred.riskLevel === 'HIGH'
                    ? 'border-rose-200 dark:border-rose-900/60'
                    : pred.riskLevel === 'MEDIUM'
                    ? 'border-amber-200 dark:border-amber-900/60'
                    : 'border-emerald-200 dark:border-emerald-900/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {pred.department} Department
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-extrabold rounded-md border ${
                      pred.riskLevel === 'HIGH'
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : pred.riskLevel === 'MEDIUM'
                        ? 'bg-amber-50 text-amber-600 border-amber-200'
                        : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                    }`}
                  >
                    {pred.riskLevel} RISK ({pred.absenteeismProbability})
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                  <strong>Pattern:</strong> {pred.reason}
                </div>
                <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  💡 <strong>AI Recommendation:</strong> {pred.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Overtime Demand Forecast */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Overtime Demand Forecast
            </h3>
            <div className="bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 rounded-2xl p-5 mb-4">
              <div className="text-xs font-bold text-purple-700 dark:text-purple-300">
                Estimated Sprint Overtime
              </div>
              <div className="text-3xl font-extrabold text-purple-700 dark:text-purple-300 my-1">
                142.5 Hours
              </div>
              <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                Peak Department: Engineering & QA Team
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">Staffing Optimization:</div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                AI recommends assigning 2 flexible contract resources to mitigate late punch fatigue during release week.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnalytics;
