import React from 'react';
import { LuShield, LuClock, LuCircleCheck as LuCheckCircle2, LuLock, LuSparkles, LuBuilding, LuQrCode } from 'react-icons/lu';

export const CorporateShieldLogo = ({ size = 'md' }) => {
  const isLarge = size === 'lg';
  return (
    <div className="flex items-center gap-3">
      <div className={`relative ${isLarge ? 'w-12 h-12' : 'w-10 h-10'} flex items-center justify-center shrink-0`}>
        {/* Outer subtle glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] rounded-xl blur-[6px] opacity-60 corporate-beam pointer-events-none" />
        {/* Shield Frame */}
        <div className="relative w-full h-full rounded-xl bg-gradient-to-b from-[#0B3A57] to-[#082B40] border border-[#19D8E5]/50 flex items-center justify-center shadow-lg shadow-[#061B2C]/50">
          <svg className={isLarge ? 'w-6 h-6' : 'w-5 h-5'} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L4 5.5V11C4 16.5 7.5 20.8 12 22C16.5 20.8 20 16.5 20 11V5.5L12 2Z"
              stroke="url(#shield-grad)"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="rgba(0, 184, 176, 0.15)"
            />
            <path
              d="M9 11.5L11 13.5L15 9.5"
              stroke="#19D8E5"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="shield-grad" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#19D8E5" />
                <stop offset="1" stopColor="#00B8B0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div>
        <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#F8FAFC] leading-tight">
          Smart Attendance
        </h1>
        <p className="text-[11px] font-medium tracking-wide text-[#A9C4D5]">
          Work Smarter. Be Present.
        </p>
      </div>
    </div>
  );
};

const CorporateBrandPanel = ({ isRegister = false }) => {
  return (
    <div className="relative w-full h-full min-h-[340px] md:min-h-full bg-gradient-to-b from-[#082B40] via-[#062135] to-[#061B2C] p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-[#1a3f55]/60">
      {/* Background Architectural Skyscraper Vector Graphics (Option 6 style) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-90">
        <svg
          className="absolute right-0 top-0 h-full w-[120%] max-w-none text-[#19D8E5]"
          viewBox="0 0 450 650"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Building Gradients */}
            <linearGradient id="bldg-grad-1" x1="120" y1="0" x2="280" y2="650" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E3D5C" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#0A2D45" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#061B2C" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id="bldg-grad-2" x1="240" y1="80" x2="420" y2="650" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#104B73" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#0B3450" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#061B2C" stopOpacity="0.98" />
            </linearGradient>

            <linearGradient id="beam-cyan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#19D8E5" stopOpacity="0" />
              <stop offset="50%" stopColor="#19D8E5" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#00B8B0" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="glass-reflect" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#19D8E5" stopOpacity="0.22" />
              <stop offset="45%" stopColor="#00B8B0" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#061B2C" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Perspective Skyscraper 1 (Background Tower) */}
          <polygon points="170,40 310,120 310,650 170,650" fill="url(#bldg-grad-1)" />
          {/* Perspective grid lines background tower */}
          <line x1="170" y1="40" x2="170" y2="650" stroke="#1a4f6d" strokeWidth="1.2" />
          <line x1="216" y1="66" x2="216" y2="650" stroke="#16435e" strokeWidth="0.8" />
          <line x1="262" y1="92" x2="262" y2="650" stroke="#16435e" strokeWidth="0.8" />
          <line x1="310" y1="120" x2="310" y2="650" stroke="#1a4f6d" strokeWidth="1.2" />

          {/* Perspective Skyscraper 2 (Foreground Tower with sharp cyan edge) */}
          <polygon points="260,0 410,90 410,650 260,650" fill="url(#bldg-grad-2)" />
          <polygon points="260,0 410,90 410,650 260,650" fill="url(#glass-reflect)" />

          {/* Vertical Architectural mullions */}
          <line x1="260" y1="0" x2="260" y2="650" stroke="#19D8E5" strokeWidth="1.8" strokeOpacity="0.85" />
          <line x1="297" y1="22" x2="297" y2="650" stroke="#246788" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="335" y1="45" x2="335" y2="650" stroke="#246788" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="372" y1="67" x2="372" y2="650" stroke="#246788" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="410" y1="90" x2="410" y2="650" stroke="#00B8B0" strokeWidth="1.2" strokeOpacity="0.7" />

          {/* Horizontal floor division light bars */}
          {[120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600].map((y, idx) => (
            <g key={idx}>
              <line
                x1="260"
                y1={y}
                x2="410"
                y2={y + 35}
                stroke="url(#beam-cyan)"
                strokeWidth={idx % 3 === 0 ? "1.5" : "0.75"}
                opacity={idx % 2 === 0 ? "0.85" : "0.45"}
              />
              <line
                x1="170"
                y1={y - 30}
                x2="260"
                y2={y}
                stroke="#17506f"
                strokeWidth="0.75"
                opacity="0.5"
              />
            </g>
          ))}

          {/* Diagonal corporate light slash */}
          <line x1="140" y1="650" x2="450" y2="150" stroke="#19D8E5" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.3" />
        </svg>

        {/* Ambient Teal/Cyan Glow Orbs */}
        <div className="absolute top-10 left-10 w-48 h-48 bg-[#00B8B0]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-16 right-0 w-64 h-64 bg-[#19D8E5]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Option 6 signature decorative corner geometric accent */}
        <div className="absolute bottom-0 right-0 w-24 h-24 overflow-hidden pointer-events-none">
          <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-gradient-to-tl from-[#19D8E5]/30 to-[#00B8B0]/10 transform rotate-45 border-t border-l border-[#19D8E5]/40" />
        </div>
      </div>

      {/* Top Header: Shield Logo and Corporate Name */}
      <div className="relative z-10 corporate-fade-in">
        <CorporateShieldLogo size="lg" />

        {/* Enterprise Security Pill */}
        <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#082B40]/80 border border-[#24566B] text-[11px] font-semibold text-[#19D8E5] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#00B8B0] animate-pulse" />
          <span>Enterprise Attendance Cloud • v2.4</span>
        </div>
      </div>

      {/* Middle: Feature highlights (especially clean on Registration or Login) */}
      <div className="relative z-10 my-8 corporate-slide-up">
        {isRegister ? (
          <div className="space-y-3.5 bg-[#082B40]/75 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-[#24566B]/60 shadow-xl shadow-[#061B2C]/40">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19D8E5] flex items-center gap-1.5">
              <LuSparkles size={14} className="text-[#00B8B0]" />
              <span>Next-Gen Workforce Suite</span>
            </div>
            <p className="text-xs text-[#A9C4D5] leading-relaxed">
              Automate verification with GPS geofencing, dynamic QR authentication, and real-time biometric synchronization.
            </p>
            <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[#1a3f55]/60 text-[11px] text-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <LuCheckCircle2 size={14} className="text-[#00B8B0] shrink-0" />
                <span>Zero-Trust Real-time Verification</span>
              </div>
              <div className="flex items-center gap-2">
                <LuCheckCircle2 size={14} className="text-[#00B8B0] shrink-0" />
                <span>Geofenced & QR Kiosk Punching</span>
              </div>
              <div className="flex items-center gap-2">
                <LuCheckCircle2 size={14} className="text-[#00B8B0] shrink-0" />
                <span>Automated Payroll & Leave Tracking</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden sm:block space-y-3 bg-[#082B40]/60 backdrop-blur-md rounded-2xl p-4.5 border border-[#24566B]/50 shadow-xl shadow-[#061B2C]/40">
            <div className="flex items-center gap-2 text-xs font-bold text-[#19D8E5]">
              <LuLock size={14} className="text-[#00B8B0]" />
              <span>Multi-Tier Role Guard Active</span>
            </div>
            <p className="text-xs text-[#A9C4D5] leading-relaxed">
              Unified authentication for Super Administrators, HR Personnel, and Employee Self-Service.
            </p>
            <div className="flex items-center gap-3 pt-2 text-[11px] font-medium text-[#A9C4D5] border-t border-[#1a3f55]/50">
              <span className="flex items-center gap-1 text-[#F8FAFC]">
                <LuClock size={13} className="text-[#19D8E5]" /> Live Sync
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-[#F8FAFC]">
                <LuShield size={13} className="text-[#00B8B0]" /> 256-Bit SSL
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Option 6 Large Tagline */}
      <div className="relative z-10 pt-4 border-t border-[#1a3f55]/60">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC] tracking-tight leading-tight">
          Smart Attendance
        </h2>
        <p className="text-sm sm:text-base font-semibold text-[#19D8E5] mt-0.5">
          for a Productive Tomorrow
        </p>
        <p className="text-[11px] text-[#A9C4D5] mt-2 opacity-80">
          Secure, compliant, and always available.
        </p>
      </div>
    </div>
  );
};

export default CorporateBrandPanel;
