import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  RefreshCw,
  MessageSquare,
  ArrowRight,
  Zap,
  TrendingUp,
  ShieldAlert,
  CheckCircle2,
  Download,
} from 'lucide-react';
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
    'Who is absent today across all departments?',
    'Show late arrival patterns and morning rush peak',
    'What is the forecasted overtime cost this month?',
    'Which department has highest absenteeism risk?',
  ];

  const exportInsightsCSV = () => {
    const predictions = insights?.predictions || [
      { department: 'Engineering', riskLevel: 'LOW', predictedAbsenteeismRate: '3.2%', recommendation: 'Normal distribution' },
      { department: 'Operations', riskLevel: 'MEDIUM', predictedAbsenteeismRate: '8.4%', recommendation: 'Monitor Monday morning punches' },
      { department: 'Support', riskLevel: 'LOW', predictedAbsenteeismRate: '4.1%', recommendation: 'Optimal staffing levels' },
    ];
    const headers = ['Department', 'Risk Level', 'Predicted Absenteeism Rate', 'AI Recommendation'];
    const rows = predictions.map((p) => [
      `"${p.department || ''}"`,
      `"${p.riskLevel || 'LOW'}"`,
      `"${p.predictedAbsenteeismRate || '5%'}"`,
      `"${(p.recommendation || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `AI_Attendance_Forecast_${new Date().toISOString().split('T')[0]}.csv`;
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
            <Sparkles size={22} className="text-[#00B8B0] dark:text-[#19D8E5]" />
            <span>AI Attendance Intelligence & Predictions</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-0.5">
            Autonomous machine learning models analyzing check-in patterns, forecasting absenteeism
            risk, and predicting overtime demand.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={exportInsightsCSV}
            className="flex items-center gap-2 px-3.5 py-2.5 app-card hover:border-emerald-500 text-slate-700 dark:text-[#F8FAFC] rounded-xl text-xs font-bold transition shadow-xs"
          >
            <Download size={14} className="text-emerald-500" />
            <span>Export Forecast</span>
          </button>
          <button
            onClick={() => setChatOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-white rounded-xl text-xs font-bold shadow-md shadow-[#00B8B0]/20 hover:shadow-lg hover:brightness-110 active:scale-95 transition"
          >
            <MessageSquare size={14} />
            <span>Open AI Chat Assistant</span>
          </button>
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#082B40] border border-[#D2E4EE] dark:border-[#24566B] text-[#082B40] dark:text-white rounded-xl text-xs font-bold shadow-xs hover:border-[#00B8B0] transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Top AI Highlight Card */}
      <div className="bg-gradient-to-r from-[#061B2C] via-[#082B40] to-[#0B3047] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#24566B] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00B8B0]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#19D8E5] shadow-inner">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Executive AI Summary</h2>
            <span className="text-xs text-[#A9C4D5]">
              Analyzed punch records across active personnel
            </span>
          </div>
        </div>
        <p className="text-sm text-cyan-50/90 leading-relaxed max-w-4xl">
          "Organizational attendance adherence is tracking at{' '}
          <strong className="text-[#19D8E5] font-bold">{insights?.growthMetric || '94.2%'}</strong>.
          Morning peak punch distribution is clustered between 08:50 AM and 09:10 AM. Late arrivals
          dropped significantly following the implementation of dynamic GPS Geofencing and QR
          codes."
        </p>

        {/* Interactive Chat Prompt Banner within Hero */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#A9C4D5]">
            <Zap size={15} className="text-[#19D8E5] shrink-0" />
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
      <div className="app-card p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-extrabold text-[#082B40] dark:text-white flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#00B8B0]" />
            <span>Instant AI Chat Prompts</span>
          </div>
          <span className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
            Click any prompt to open chat
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => setChatOpen(true)}
              className="text-left p-3 rounded-xl bg-slate-50 dark:bg-[#0B3047] hover:bg-[#00B8B0]/10 border border-[#D2E4EE] dark:border-[#24566B] hover:border-[#00B8B0] text-xs font-medium text-[#082B40] dark:text-white transition flex items-center justify-between group"
            >
              <span className="line-clamp-1">{q}</span>
              <ArrowRight
                size={13}
                className="text-slate-400 group-hover:text-[#00B8B0] group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Predictive Absenteeism & Overtime Forecast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Absenteeism Risk Matrix */}
        <div className="lg:col-span-2 app-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#082B40] dark:text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-[#00B8B0]" />
              <span>Department Absenteeism Risk Forecast</span>
            </h3>
            <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
              Live Simulation
            </span>
          </div>

          <div className="space-y-3">
            {insights?.predictions?.map((pred, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border bg-slate-50 dark:bg-[#0B3047]/60 ${
                  pred.riskLevel === 'HIGH'
                    ? 'border-rose-200 dark:border-rose-900/60'
                    : pred.riskLevel === 'MEDIUM'
                      ? 'border-amber-200 dark:border-amber-900/60'
                      : 'border-emerald-200 dark:border-emerald-900/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-extrabold text-sm text-[#082B40] dark:text-white">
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
                <div className="text-xs text-[#53758A] dark:text-[#A9C4D5] mb-1.5">
                  <strong>Pattern:</strong> {pred.reason}
                </div>
                <div className="text-xs font-semibold text-[#00B8B0] dark:text-[#19D8E5]">
                  💡 <strong>AI Recommendation:</strong> {pred.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Overtime Demand Forecast */}
        <div className="app-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#082B40] dark:text-white mb-4">
              Overtime Demand Forecast
            </h3>
            <div className="bg-[#00B8B0]/10 dark:bg-[#0B3047] border border-[#00B8B0]/25 rounded-2xl p-5 mb-4">
              <div className="text-xs font-bold text-[#00B8B0] dark:text-[#19D8E5]">
                Estimated Sprint Overtime
              </div>
              <div className="text-3xl font-extrabold text-[#082B40] dark:text-white my-1">
                {insights?.overtimeForecast?.estimatedTotalOvertimeHours || '142.5 Hours'}
              </div>
              <div className="text-[11px] text-[#53758A] dark:text-[#A9C4D5] font-medium">
                Peak Department: {insights?.overtimeForecast?.peakDepartment || 'Engineering & QA'}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#0B3047]/60 p-4 rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#082B40] dark:text-white">Staffing Optimization:</div>
              <p className="text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
                {insights?.overtimeForecast?.recommendedStaffingAdjustment ||
                  'AI recommends assigning flexible contract resources to mitigate late punch fatigue during peak delivery cycles.'}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#D2E4EE] dark:border-[#24566B]">
            <button
              onClick={() => setChatOpen(true)}
              className="w-full py-2.5 bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 text-[#00B8B0] dark:text-[#19D8E5] border border-[#00B8B0]/30 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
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
