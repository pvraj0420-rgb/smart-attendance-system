import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuShieldCheck, LuLock, LuEye, LuFileText, LuDatabase, LuUserCheck, LuServer, LuGlobe, LuMail, LuArrowLeft, LuCircleCheck as LuCheckCircle2, LuCircleAlert as LuAlertCircle, LuClock, LuMapPin, LuRadio } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';

const PrivacyPolicy = () => {
  const { user, isEmployee } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (user) {
      navigate(isEmployee ? '/employee/dashboard' : '/admin/dashboard');
    } else {
      navigate('/login');
    }
  };

  const lastUpdated = 'November 04, 2026';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-pop-in">
      {/* Top Navigation Banner */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-[#53758A] dark:text-[#A9C4D5] bg-white dark:bg-[#082B40] hover:bg-slate-100 dark:hover:bg-[#0B3047] border border-[#D2E4EE] dark:border-[#24566B] transition shadow-xs"
        >
          <LuArrowLeft size={14} />
          <span>Back</span>
        </button>

        <span className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5] flex items-center gap-1.5">
          <LuClock size={13} className="text-[#00B8B0]" />
          Last Updated: <strong>{lastUpdated}</strong>
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="app-card p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-teal-900/10 via-cyan-900/5 to-transparent">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0 shadow-xs">
            <LuShieldCheck size={26} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1.5 leading-relaxed">
              This Privacy Policy explains how <strong>Smart HRM Enterprise</strong> collects, uses, protects, and handles personal, operational, and attendance data across the Smart Attendance System platform.
            </p>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-6 text-[#082B40] dark:text-[#F8FAFC]">
        {/* 1. Introduction & Purpose */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuFileText size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              1. Introduction & Purpose
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            Smart HRM Enterprise operates the Smart Attendance System to facilitate workforce management, shift scheduling, verified clock-in/clock-out tracking, leave administration, and payroll computations. We are committed to safeguarding the privacy and confidentiality of our employees, contract staff, HR personnel, and system administrators.
          </p>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            By accessing or using our application, you acknowledge that your personal and workplace data will be processed strictly in accordance with this Privacy Policy and applicable data protection regulations.
          </p>
        </section>

        {/* 2. Information Collected from Users */}
        <section className="app-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuDatabase size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              2. Information We Collect
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            To provide precise attendance verification and administrative workflows, we collect the following categories of information:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
                <LuUserCheck size={14} className="text-[#00B8B0]" />
                Identity & Employment Data
              </div>
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
                Full legal name, corporate email address, employee identification code, contact phone number, assigned branch, department, designation, salary bracket, and profile photograph.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
                <LuClock size={14} className="text-[#00B8B0]" />
                Attendance & Time Logs
              </div>
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
                Exact clock-in and clock-out timestamps, daily working duration, break records, shift grace period calculations, overtime totals, and the chosen attendance verification method (PIN Keypad, QR Code, RFID Badge, or GPS Geofence).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
                <LuMapPin size={14} className="text-[#00B8B0]" />
                GPS Geolocation (Punctual Check)
              </div>
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
                Latitude and longitude coordinates captured <em>strictly at the exact instant</em> of GPS clock-in to verify authorized branch perimeter radius. We <strong>do not</strong> continuously track, monitor, or record employee locations in the background.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
                <LuRadio size={14} className="text-[#00B8B0]" />
                Badge & Security Identifiers
              </div>
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
                Assigned corporate RFID card UIDs, personal attendance PIN hash, IP address, user-agent string, and administrative audit trails recorded during account operations.
              </p>
            </div>
          </div>
        </section>

        {/* 3. How User Information is Used */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuCheckCircle2 size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              3. How We Use Your Information
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            The data collected is processed exclusively for legitimate human resources, operational, and regulatory purposes, including:
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li>Accurate recording of daily attendance, late arrivals, and total working hours.</li>
            <li>Computation of monthly payroll, allowances, deductions, and compliant payslip generation.</li>
            <li>Processing of leave applications, leave balance accounting, and public holiday calendaring.</li>
            <li>Preventing proxy clock-in, buddy punching, and unauthorized access through dynamic multi-factor verification.</li>
            <li>Security audit logging and enforcement of dynamic role-based access control (RBAC) permissions.</li>
          </ul>
        </section>

        {/* 4. Data Storage & Security Practices */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuLock size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              4. Data Storage and Security Practices
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            We employ modern enterprise security standards to defend your records against unauthorized access, alteration, disclosure, or destruction:
          </p>
          <div className="space-y-2 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5]">
            <div className="flex items-start gap-2">
              <span className="text-[#00B8B0] font-bold">•</span>
              <span><strong>Cryptographic Protection:</strong> User passwords are encrypted using high-cost bcrypt hashing algorithms with randomized salt factors.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#00B8B0] font-bold">•</span>
              <span><strong>Session Security:</strong> API requests utilize JSON Web Tokens (JWT) with defined expiration windows and cryptographic signature validation.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#00B8B0] font-bold">•</span>
              <span><strong>Data Isolation:</strong> Relational database constraints enforce employee record isolation, ensuring employees can only access their personal logs while HR and Administrators are bound by strict permission scopes.</span>
            </div>
          </div>
        </section>

        {/* 5. User Privacy & Data Protection Rights */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuUserCheck size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              5. User Privacy and Data Protection Rights
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            In accordance with applicable workplace regulations and privacy laws, you possess the following rights regarding your data:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li><strong>Right to Access:</strong> View your full historical punch records, payslips, leave balances, and profile data at any time via the self-service portal.</li>
            <li><strong>Right to Rectification:</strong> Request correction of missing punches or inaccuracies via the Attendance Correction workflow or through your HR manager.</li>
            <li><strong>Right to Portability:</strong> Export personal attendance logs in structured standard formats (CSV).</li>
            <li><strong>Security Inquiries:</strong> Inquire about security mechanisms safeguarding your credentials and personal identifiers.</li>
          </ul>
        </section>

        {/* 6. Cookies and Related Technologies */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuServer size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              6. Cookies and Local Session Technologies
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            Smart Attendance System employs strictly essential local storage and session items required for application functionality:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li><strong>Authentication Tokens:</strong> Secure local storage of authorization headers to maintain authenticated user sessions.</li>
            <li><strong>Theme Preference:</strong> Storing user visual preference (Light or Dark mode).</li>
            <li><strong>Zero Commercial Trackers:</strong> We <strong>never</strong> install third-party advertising cookies, cross-site trackers, or marketing analytics scripts.</li>
          </ul>
        </section>

        {/* 7. Third-Party Services and Data Sharing */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuGlobe size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              7. Third-Party Services and Data Sharing
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            We do not sell, rent, or lease employee data to external third parties. Data sharing is confined strictly to:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li><strong>Public Holiday Calendars:</strong> Live holiday queries made anonymously to public calendar services (Nager.Date / Date-Holidays API) using country and region codes, sharing no personal information.</li>
            <li><strong>Single Sign-On Providers:</strong> Google Identity Services (OAuth 2.0) used only when explicitly selected by the employee for authentication.</li>
            <li><strong>Legal & Regulatory Authorities:</strong> Where disclosure is legally mandated by court order or statutory employment law.</li>
          </ul>
        </section>

        {/* 8. Contact Information */}
        <section className="app-card p-6 sm:p-7 space-y-3 bg-slate-50 dark:bg-[#0B3047]/40 border border-[#D2E4EE] dark:border-[#24566B]">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuMail size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              8. Privacy Queries & Data Protection Contact
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            If you have questions, concerns, or requests regarding this Privacy Policy or your personal information, please reach out to our corporate human resources and data compliance desk:
          </p>
          <div className="pt-2 text-xs sm:text-sm space-y-1 text-[#082B40] dark:text-white font-medium">
            <div><strong>Company:</strong> Smart HRM Enterprise</div>
            <div><strong>Email:</strong> <a href="mailto:hr@smartattendance.internal" className="text-[#00B8B0] hover:underline">hr@smartattendance.internal</a></div>
            <div><strong>Support Desk:</strong> <a href="mailto:support@smartattendance.internal" className="text-[#00B8B0] hover:underline">support@smartattendance.internal</a></div>
            <div><strong>Corporate Phone:</strong> +91 79 4000 1234</div>
            <div><strong>Headquarters:</strong> Ahmedabad Technology Park, Gujarat, India</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
