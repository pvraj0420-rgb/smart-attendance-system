import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LuScale, LuShieldCheck, LuFileText, LuLock, LuClock, LuArrowLeft, LuCircleCheck as LuCheckCircle2, LuTriangleAlert as LuAlertTriangle, LuBan, LuBuilding2, LuMail, LuPhone, LuMapPin, LuRadio, LuQrCode, LuKeyRound, LuDatabase, LuServer, LuGlobe, LuExternalLink, LuShield } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';
import { CorporateShieldLogo } from '../Auth/CorporateBrandPanel';

const TermsPrivacyPolicy = ({ initialTab = 'terms' }) => {
  const { user, isEmployee } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab from prop, location path, or state
  const getInitialTab = () => {
    if (location.pathname.includes('privacy')) return 'privacy';
    if (location.pathname.includes('terms')) return 'terms';
    return initialTab;
  };

  const [activeTab, setActiveTab] = useState(getInitialTab);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (user) {
      navigate(isEmployee ? '/employee/dashboard' : '/admin/dashboard');
    } else {
      navigate('/login');
    }
  };

  const effectiveDate = 'November 04, 2026';

  return (
    <div className="corporate-legal-root min-h-screen bg-[#061B2C] text-[#F8FAFC] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6 animate-pop-in">
        {/* Top Navigation & Branding Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-[#24566B]/50">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#A9C4D5] bg-[#082B40] hover:bg-[#0B3047] hover:text-white border border-[#24566B] transition shadow-xs cursor-pointer focus:outline-none"
              title="Go Back"
            >
              <LuArrowLeft size={14} />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-2">
              <CorporateShieldLogo size="sm" />
              <span className="text-xs font-extrabold tracking-wide text-white uppercase hidden sm:inline">
                Smart Attendance Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#A9C4D5]">
            <span className="flex items-center gap-1.5 font-semibold">
              <LuClock size={13} className="text-[#00B8B0]" />
              Effective: <strong className="text-white">{effectiveDate}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#00B8B0]/20 text-[#19D8E5] border border-[#00B8B0]/30">
              v2.4 Enterprise Cloud
            </span>
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#00B8B0]/15 via-[#19D8E5]/5 to-transparent rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00B8B0] to-[#19D8E5] text-[#061B2C] flex items-center justify-center shrink-0 shadow-lg font-black">
                {activeTab === 'terms' ? <LuScale size={24} /> : <LuShieldCheck size={24} />}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {activeTab === 'terms' ? 'Smart Attendance Terms of Service' : 'Smart Attendance Privacy Policy'}
                </h1>
                <p className="text-xs sm:text-sm text-[#A9C4D5] mt-1.5 leading-relaxed max-w-2xl font-medium">
                  {activeTab === 'terms'
                    ? 'Official conditions, attendance recording protocols, punch integrity regulations, and usage standards for Smart HRM Enterprise.'
                    : 'Transparent disclosure regarding personal data, biometric identifiers, punctual geofence coordinates, security safeguards, and employee rights.'}
                </p>
              </div>
            </div>

            {/* Tab Toggle Switcher */}
            <div className="flex items-center p-1 bg-[#061B2C] rounded-xl border border-[#24566B] shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`flex-1 sm:flex-none py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'terms'
                    ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-[#061B2C] shadow-md'
                    : 'text-[#A9C4D5] hover:text-white'
                }`}
              >
                <LuScale size={14} />
                <span>Terms of Service</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`flex-1 sm:flex-none py-2 px-4 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'bg-gradient-to-r from-[#00B8B0] to-[#19D8E5] text-[#061B2C] shadow-md'
                    : 'text-[#A9C4D5] hover:text-white'
                }`}
              >
                <LuShieldCheck size={14} />
                <span>Privacy Policy</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content: 1. TERMS AND CONDITIONS */}
        {activeTab === 'terms' && (
          <div className="space-y-6 text-[#F8FAFC]">
            {/* 1. Introduction and Acceptance */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#19D8E5]">
                <LuFileText size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  1. Scope & Acceptance of Agreement
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Welcome to the <strong>Smart Attendance System</strong>, operated by Smart HRM Enterprise. By creating an account, authenticating into your user dashboard, logging attendance punches, submitting leave applications, or reviewing payroll records, you confirm that you have read, understood, and agreed to be legally bound by these Terms of Service.
              </p>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                If you do not agree with any terms outlined herein, you must immediately cease accessing the system and report your concern to your Human Resources or IT administration department.
              </p>
            </section>

            {/* 2. User Accounts & Multi-Factor Credentials */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#19D8E5]">
                <LuLock size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  2. User Eligibility & Credential Security
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Access to the platform is restricted strictly to active corporate employees, contractors, department managers, HR personnel, and designated system administrators:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
                <li><strong>Personal Digital PIN:</strong> Each user is assigned a confidential 4-digit Digital Attendance PIN. You are strictly forbidden from sharing your PIN with colleagues or third parties.</li>
                <li><strong>Corporate RFID Badges:</strong> Physical contactless RFID badges are serialized and bound exclusively to your employee profile. Lending or transferring badges to another individual is considered a violation of employment policy.</li>
                <li><strong>Credential Safeguarding:</strong> Users are responsible for maintaining the confidentiality of their passwords. Any unauthorized activity performed under your credentials will be attributed to your profile until reported.</li>
              </ul>
            </section>

            {/* 3. Punch Verification Methods & Integrity */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-4 shadow-md">
              <div className="flex items-center gap-2.5 text-[#19D8E5]">
                <LuCheckCircle2 size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  3. Verified Attendance Punching Protocols
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                The Smart Attendance System provides four multi-modal clock-in and clock-out mechanisms to support workplace flexibility:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#19D8E5]">
                    <LuKeyRound size={15} />
                    <span>Digital PIN Keypad</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Fast on-screen or physical keypad entry with real-time hash verification. Four illuminated indicators validate PIN entry before registering clock-in or clock-out.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#19D8E5]">
                    <LuQrCode size={15} />
                    <span>Dynamic Office QR Code</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Cryptographic tokens dynamically generated per branch terminal. Codes rotate automatically and expire rapidly to prevent screenshot sharing or off-premise punching.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#19D8E5]">
                    <LuRadio size={15} />
                    <span>Contactless RFID Smartcard</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Instant contactless badge tapping with near-field visual wave feedback. Validates serial identifier (e.g. RFID-98xxx-X) directly against active employee registry.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#19D8E5]">
                    <LuMapPin size={15} />
                    <span>GPS Geofence & WFH Remote</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Validates on-site physical coordinates against designated branch perimeter (e.g., 300m radius). Telecommuting employees use the explicit "Punch as Remote (WFH)" workflow.
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Strict Ban on Buddy Punching & Fraud */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-rose-400">
                <LuBan size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  4. Prohibition of Fraud & Proxy Punching
                </h2>
              </div>
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2 text-xs sm:text-sm text-[#F8FAFC]">
                <p className="font-semibold text-rose-300">
                  Zero-Tolerance for Proxy ("Buddy") Clock-In and Coordinate Spoofing:
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-[#A9C4D5]">
                  <li>Logging attendance on behalf of another employee is treated as deliberate fraud under company disciplinary codes.</li>
                  <li>Injecting fabricated GPS coordinates, mock location emulators, or system clock manipulation tools triggers automated audit flags.</li>
                  <li>Violations may result in formal disciplinary proceedings, attendance forfeiture, or termination of employment.</li>
                </ul>
              </div>
            </section>

            {/* 5. Shift Schedules & Attendance Corrections */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#19D8E5]">
                <LuClock size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  5. Shift Rules & Attendance Corrections
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Employees must adhere to their assigned shift timing (e.g., General Morning Shift, Evening Operations, Flexible Tech Shift). Clock-ins recorded past the designated grace period are logged as <strong>Late Arrival</strong>.
              </p>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                If an employee fails to check in or check out due to an operational emergency or technical interruption, they must submit a formal <strong>Attendance Correction Request</strong> through the portal within 48 hours for managerial review and approval.
              </p>
            </section>

            {/* 6. Leave Applications & Automated Payroll */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#19D8E5]">
                <LuFileText size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  6. Leave Management & Automated Payroll Calculation
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Leave balances (Paid Leave, Sick Leave, Casual Leave) are tracked in real-time. Unplanned or unapproved absences are marked as <strong>Absent</strong> and automatically deducted from the monthly payroll cycle in accordance with local statutory labor regulations.
              </p>
            </section>

            {/* 7. Corporate Legal Contact */}
            <section className="app-card bg-[#0B3047] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuMail size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  7. Legal & Compliance Inquiry Desk
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                For questions regarding terms, shift classifications, or employment policies:
              </p>
              <div className="text-xs sm:text-sm text-[#F8FAFC] space-y-1 font-medium pt-1">
                <div><strong>Entity:</strong> Smart HRM Enterprise Legal Compliance</div>
                <div><strong>Email:</strong> <a href="mailto:hr@smartattendance.internal" className="text-[#19D8E5] hover:underline">hr@smartattendance.internal</a></div>
                <div><strong>Support Helpline:</strong> +91 79 4000 1234</div>
                <div><strong>Campus:</strong> Ahmedabad Technology Park, Gujarat, India</div>
              </div>
            </section>
          </div>
        )}

        {/* Tab Content: 2. PRIVACY POLICY */}
        {activeTab === 'privacy' && (
          <div className="space-y-6 text-[#F8FAFC]">
            {/* 1. Introduction & Zero Tracking Policy */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuShield size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  1. Privacy Commitment & Zero Advertising
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Smart HRM Enterprise respects the personal dignity and privacy of all employees, managers, and system administrators. This Privacy Policy outlines how your personal data, attendance logs, and technical identifiers are handled across the Smart Attendance System platform.
              </p>
              <div className="p-3.5 rounded-xl bg-[#00B8B0]/10 border border-[#00B8B0]/30 text-xs sm:text-sm text-[#19D8E5] font-semibold">
                ✓ We do NOT sell, rent, monetize, or disclose employee data to external marketing vendors. We employ zero third-party commercial trackers or advertising scripts.
              </div>
            </section>

            {/* 2. Categories of Information Collected */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-4 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuDatabase size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  2. Categories of Information Collected
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="text-xs font-bold text-[#19D8E5] flex items-center gap-1.5">
                    <LuBuilding2 size={14} />
                    <span>Profile & Employment Data</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Full name, employee code (EMP-xxxx), corporate email, phone number, branch assignment, department, designation, salary bracket, and profile picture.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="text-xs font-bold text-[#19D8E5] flex items-center gap-1.5">
                    <LuClock size={14} />
                    <span>Attendance Time Records</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Exact millisecond timestamps of clock-in and clock-out, total daily working duration, break records, overtime, and verification method utilized.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="text-xs font-bold text-[#19D8E5] flex items-center gap-1.5">
                    <LuMapPin size={14} />
                    <span>Instantaneous GPS Coordinates</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Latitude, longitude, and device accuracy captured <strong>strictly at the exact moment</strong> of check-in to verify branch geofence radius.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B3047] border border-[#24566B] space-y-1.5">
                  <div className="text-xs font-bold text-[#19D8E5] flex items-center gap-1.5">
                    <LuRadio size={14} />
                    <span>Security & Credential Identifiers</span>
                  </div>
                  <p className="text-xs text-[#A9C4D5] leading-relaxed">
                    Assigned RFID card UIDs, bcrypt cryptographic hash of the personal Attendance PIN, IP address, user-agent string, and administrative action logs.
                  </p>
                </div>
              </div>
            </section>

            {/* 3. Strict Geofencing & Location Transparency */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuMapPin size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  3. Punctual Geolocation Verification & Privacy
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                We believe in absolute transparency regarding employee location data:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
                <li><strong>No Continuous Tracking:</strong> The Smart Attendance System does <strong>NOT</strong> track your movement, monitor routes, or record background location when you are off duty or navigating outside the punch window.</li>
                <li><strong>Point-in-Time Verification:</strong> Coordinates are collected only when you explicitly press the "Verify GPS & Punch" button to confirm presence within the authorized branch radius.</li>
                <li><strong>Remote Worker Privacy:</strong> Remote employees who select "Punch as Work From Home" are verified without geographic perimeter enforcement.</li>
              </ul>
            </section>

            {/* 4. Data Security & Cryptographic Standards */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuLock size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  4. Enterprise Security & Encryption Architecture
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                Your data is fortified through multi-layered modern enterprise defenses:
              </p>
              <div className="space-y-2 text-xs sm:text-sm text-[#A9C4D5]">
                <div className="flex items-start gap-2">
                  <span className="text-[#19D8E5] font-bold">•</span>
                  <span><strong>Bcrypt Password & PIN Hashing:</strong> Passwords and numeric PINs are protected with randomized cryptographic salt rounds. Plaintext credentials are never saved.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#19D8E5] font-bold">•</span>
                  <span><strong>JWT Authentication Tokens:</strong> REST API communications are verified via JSON Web Tokens with defined expiry windows and cryptographic signatures.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#19D8E5] font-bold">•</span>
                  <span><strong>Strict MySQL Relational Isolation:</strong> Fine-grained Role-Based Access Control (RBAC) ensures employees can only access their personal records, while HR and Admins operate under auditable authorization scopes.</span>
                </div>
              </div>
            </section>

            {/* 5. Employee Data Rights & Self-Service */}
            <section className="app-card bg-[#082B40] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuCheckCircle2 size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  5. Employee Privacy & Self-Service Rights
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                As a valued workforce member, you maintain full visibility into your records:
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
                <li><strong>Right of Inspection:</strong> Review complete historical attendance punch logs, timecards, and leave balances directly from your employee dashboard.</li>
                <li><strong>Right of Correction:</strong> Submit attendance adjustments for missed or disputed punches through the official Attendance Correction workflow.</li>
                <li><strong>Data Export:</strong> Download official monthly payslips and personal attendance statements in standardized PDF and CSV formats.</li>
              </ul>
            </section>

            {/* 6. Data Protection Officer Contact */}
            <section className="app-card bg-[#0B3047] border border-[#24566B] rounded-2xl p-6 sm:p-7 space-y-3 shadow-md">
              <div className="flex items-center gap-2.5 text-[#00B8B0]">
                <LuMail size={18} />
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  6. Data Protection Officer & Privacy Desk
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#A9C4D5] leading-relaxed">
                To exercise your privacy rights or submit data protection inquiries:
              </p>
              <div className="text-xs sm:text-sm text-[#F8FAFC] space-y-1 font-medium pt-1">
                <div><strong>Office:</strong> Data Protection & Information Security Desk</div>
                <div><strong>Company:</strong> Smart HRM Enterprise</div>
                <div><strong>Direct Email:</strong> <a href="mailto:privacy@smartattendance.internal" className="text-[#19D8E5] hover:underline">privacy@smartattendance.internal</a></div>
                <div><strong>Support Desk:</strong> <a href="mailto:support@smartattendance.internal" className="text-[#19D8E5] hover:underline">support@smartattendance.internal</a></div>
                <div><strong>Headquarters:</strong> Ahmedabad Technology Park, Gujarat, India</div>
              </div>
            </section>
          </div>
        )}

        {/* Footer Navigation Link */}
        <div className="pt-6 border-t border-[#24566B]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A9C4D5]">
          <div>
            © {new Date().getFullYear()} Smart HRM Enterprise. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('terms')}
              className={`hover:underline cursor-pointer ${activeTab === 'terms' ? 'text-[#19D8E5] font-bold' : ''}`}
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`hover:underline cursor-pointer ${activeTab === 'privacy' ? 'text-[#19D8E5] font-bold' : ''}`}
            >
              Privacy Policy
            </button>
            <span>•</span>
            <Link to="/support" className="hover:underline text-[#00B8B0]">
              Support Center
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsPrivacyPolicy;

