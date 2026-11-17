import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuFileText, LuShieldAlert, LuCircleCheck as LuCheckCircle2, LuTriangleAlert as LuAlertTriangle, LuScale, LuLock, LuUserCheck, LuBan, LuClock, LuArrowLeft, LuMail, LuBuilding2 } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';

const Terms = () => {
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

  const effectiveDate = 'November 04, 2026';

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
          Effective Date: <strong>{effectiveDate}</strong>
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="app-card p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-blue-900/10 via-cyan-900/5 to-transparent">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
            <LuScale size={26} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              Terms and Conditions
            </h1>
            <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1.5 leading-relaxed">
              These Terms and Conditions govern authorized access to and use of the <strong>Smart HRM Enterprise</strong> Smart Attendance System. Please review them carefully.
            </p>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-6 text-[#082B40] dark:text-[#F8FAFC]">
        {/* 1. Introduction and Acceptance */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuFileText size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              1. Introduction & Acceptance of Terms
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            Welcome to the Smart Attendance System, operated by Smart HRM Enterprise. By creating an account, signing in, logging attendance punches, submitting leave applications, or otherwise accessing this platform, you agree to comply with and be legally bound by these Terms and Conditions.
          </p>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            If you disagree with any portion of these terms, you must refrain from accessing the application and promptly notify your human resources representative.
          </p>
        </section>

        {/* 2. User Eligibility & Account Responsibilities */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuUserCheck size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              2. User Eligibility and Account Responsibilities
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            Access to this system is restricted exclusively to authorized personnel:
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li><strong>Authorized Personnel Only:</strong> You must be an active employee, contractor, HR officer, or designated administrator with credentials issued by Smart HRM Enterprise.</li>
            <li><strong>Credential Confidentiality:</strong> You are responsible for safeguarding your login password and personal Attendance PIN. Sharing credentials or lending assigned RFID cards to any other individual is strictly prohibited.</li>
            <li><strong>Immediate Notification:</strong> You must notify system administrators immediately if you suspect compromised credentials, lost RFID badges, or unauthorized account access.</li>
          </ul>
        </section>

        {/* 3. Rules for Using the Application */}
        <section className="app-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuShieldAlert size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              3. Attendance Recording Rules & Punch Integrity
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            The integrity of time tracking is paramount to company operations, payroll compliance, and trust:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
                <LuBan size={14} />
                Strict Ban on Proxy / Buddy Punching
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-200/80 leading-relaxed">
                Punching attendance on behalf of another employee, or requesting another person to punch your card, PIN, or QR code, is treated as fraudulent misconduct and grounds for disciplinary action.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                <LuAlertTriangle size={14} />
                No GPS or Token Spoofing
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-200/80 leading-relaxed">
                Attempting to spoof GPS coordinates, bypass branch geofence radiuses, inject simulated biometric tokens, or tamper with system clocks is strictly prohibited and captured in audit logs.
              </p>
            </div>
          </div>
        </section>

        {/* 4. User Responsibilities and Restrictions */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuCheckCircle2 size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              4. User Responsibilities & Shift Adherence
            </h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] list-disc list-inside leading-relaxed pl-1">
            <li>Employees must record attendance promptly at the start and conclusion of each workday and during scheduled breaks.</li>
            <li>In the event of an out-of-range geofence condition while working remotely, employees must use the designated <strong>"Work From Home (Remote)"</strong> option or submit an attendance correction request.</li>
            <li>Leave applications must be submitted within designated corporate notice windows prior to taking leave, subject to manager approval.</li>
          </ul>
        </section>

        {/* 5. Data & Account-Related Terms */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuLock size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              5. Data Records, Audit Trails & Monitoring
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            All clock-in actions, clock-out actions, device types, timestamps, and geolocation points are recorded into immutable database audit logs. The employer maintains the right to review and verify attendance audit trails for payroll calculations, performance reviews, and statutory compliance.
          </p>
        </section>

        {/* 6. Service Availability & Limitations */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuClock size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              6. Service Availability and Limitations
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            While Smart HRM Enterprise strives for 99.9% uptime, access to the service may occasionally be suspended or restricted for emergency maintenance, software upgrades, or network failures. In the event of system downtime, employees are permitted to submit manual attendance corrections upon service restoration.
          </p>
        </section>

        {/* 7. Intellectual Property Rights */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuBuilding2 size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              7. Intellectual Property Rights
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            The Smart Attendance System software, architecture, database schemas, user interfaces, branding, icons, and proprietary algorithms are the exclusive intellectual property of Smart HRM Enterprise. Users receive a revocable, non-exclusive, non-transferable license to access the portal strictly for authorized employment duties.
          </p>
        </section>

        {/* 8. Termination of Accounts or Services */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuBan size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              8. Account Suspension and Termination
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            Smart HRM Enterprise reserves the right to suspend or terminate user account access immediately upon employee resignation, termination of contract, suspected security violations, or unauthorized access attempts.
          </p>
        </section>

        {/* 9. Limitation of Liability */}
        <section className="app-card p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuScale size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              9. Limitation of Liability
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            To the maximum extent permitted by law, Smart HRM Enterprise shall not be held liable for indirect, incidental, or consequential damages resulting from network interruptions, device hardware malfunctions, or temporary service outages. Disputed attendance calculations will be verified against verified branch logs and HR policies.
          </p>
        </section>

        {/* 10. Contact Information for Legal Queries */}
        <section className="app-card p-6 sm:p-7 space-y-3 bg-slate-50 dark:bg-[#0B3047]/40 border border-[#D2E4EE] dark:border-[#24566B]">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuMail size={18} />
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              10. Legal & Compliance Contact
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
            For contractual, legal, or terms-related questions, please direct formal correspondence to:
          </p>
          <div className="pt-2 text-xs sm:text-sm space-y-1 text-[#082B40] dark:text-white font-medium">
            <div><strong>Department:</strong> Legal & Human Resources Compliance</div>
            <div><strong>Company:</strong> Smart HRM Enterprise</div>
            <div><strong>Email:</strong> <a href="mailto:hr@smartattendance.internal" className="text-[#00B8B0] hover:underline">hr@smartattendance.internal</a></div>
            <div><strong>Corporate Phone:</strong> +91 79 4000 1234</div>
            <div><strong>Address:</strong> Ahmedabad Technology Park, Gujarat, India</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Terms;
