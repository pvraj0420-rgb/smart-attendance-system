import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, RefreshCw, MessageSquare, ArrowRight, Zap, TrendingUp, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { getAIInsights } from '../../services/admin/adminService';
import AIChatbotModal from '../../components/AIChatbotModal';

const AIAnalytics = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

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

  const sampleQuestions = [
    "Who is absent today across all departments?",
    "Show late arrival patterns and morning rush peak",
    "What is the forecasted overtime cost this month?",
    "Which department has highest absenteeism risk?"
  ];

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
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setChatOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg hover:brightness-110 active:scale-95 transition"
          >
            <MessageSquare size={14} />
            <span>Open AI Chat Assistant</span>
          </button>
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs hover:border-blue-500 transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Top AI Highlight Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-800/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-blue-300 shadow-inner">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Executive AI Summary</h2>
            <span className="text-xs text-blue-300">Analyzed punch records across active personnel</span>
          </div>
        </div>
        <p className="text-sm text-blue-100/90 leading-relaxed max-w-4xl">
          "Organizational attendance adherence is tracking at <strong className="text-emerald-400 font-bold">{insights?.growthMetric || '94.2%'}</strong>. Morning peak punch distribution is clustered between 08:50 AM and 09:10 AM. Late arrivals dropped significantly following the implementation of dynamic GPS Geofencing and QR codes."
        </p>

        {/* Interactive Chat Prompt Banner within Hero */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-blue-200">
            <Zap size={15} className="text-amber-400 shrink-0" />
            <span>Have a specific question about an employee or team?</span>
          </div>
          <button
            onClick={() => setChatOpen(true)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold backdrop-blur-md transition active:scale-95"
          >
            <span>Ask AI Copilot</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Quick Interactive Questions Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles size={14} className="text-blue-600" />
            <span>Instant AI Chat Prompts</span>
          </div>
          <span className="text-[11px] text-slate-400">Click any prompt to open chat</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => setChatOpen(true)}
              className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 text-xs font-medium text-slate-700 dark:text-slate-200 transition flex items-center justify-between group"
            >
              <span className="line-clamp-1">{q}</span>
              <ArrowRight size={13} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Predictive Absenteeism & Overtime Forecast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Absenteeism Risk Matrix */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-600" />
              <span>Department Absenteeism Risk Forecast</span>
            </h3>
            <span className="text-xs font-semibold text-slate-500">Live Simulation</span>
          </div>

          <div className="space-y-3">
            {insights?.predictions?.map((pred, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border bg-slate-50 dark:bg-slate-800/50 ${pred.riskLevel === 'HIGH'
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
                    className={`px-2.5 py-0.5 text-[11px] font-extrabold rounded-md border ${pred.riskLevel === 'HIGH'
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
                {insights?.overtimeForecast?.estimatedTotalOvertimeHours || '142.5 Hours'}
              </div>
              <div className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                Peak Department: {insights?.overtimeForecast?.peakDepartment || 'Engineering & QA'}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">Staffing Optimization:</div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                {insights?.overtimeForecast?.recommendedStaffingAdjustment ||
                  'AI recommends assigning flexible contract resources to mitigate late punch fatigue during peak delivery cycles.'}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setChatOpen(true)}
              className="w-full py-2.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Bot size={15} />
              <span>Query AI for Detailed Breakdown</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Chatbot Popup Modal Screen */}
      <AIChatbotModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
};

export default AIAnalytics;
