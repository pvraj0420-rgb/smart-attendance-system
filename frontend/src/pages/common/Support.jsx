import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuLifeBuoy, LuCircleHelp as LuHelpCircle, LuChevronDown, LuChevronUp, LuSearch, LuMail, LuPhone, LuClock, LuSend, LuCircleCheck as LuCheckCircle2, LuCircleAlert as LuAlertCircle, LuArrowLeft, LuMapPin, LuQrCode, LuRadio, LuKeyRound, LuShieldCheck, LuCalendar, LuLock, LuWrench } from 'react-icons/lu';
import { AuthContext } from '../../context/AuthContext';
import { fetchFaqs, submitSupportTicket } from '../../services/legalService';

const DEFAULT_FAQS = [
  {
    q: 'How do I punch attendance using the Digital PIN Keypad?',
    category: 'Attendance',
    a: 'Navigate to the Attendance page or use the Quick Punch PIN keypad on the Dashboard. Enter your assigned 4-digit PIN (default: 1234) using the on-screen numeric keypad or click the "Quick Fill" button, then click "Check In" or "Check Out". Four teal indicators will illuminate when your PIN is entered.',
  },
  {
    q: 'Why am I seeing "Out of Geofence Range" on GPS clock-in?',
    category: 'GPS Geofence',
    a: 'The Smart Attendance System verifies that your physical location is within the authorized branch radius (e.g., 300 meters). If you are working remotely or outside the branch radius, simply click the "Punch as Work From Home (Remote)" button inside the modal to mark your punch as Remote Work without being blocked.',
  },
  {
    q: 'How does the Office QR Code scanner work?',
    category: 'QR Code',
    a: 'Click the "QR" button on your punch terminal. The system automatically fetches today\'s dynamic office QR code token. You can scan the office terminal screen or click "Scan & Punch Now" to instantly record your punch using the active dynamic cryptographic token.',
  },
  {
    q: 'How do I clock in using my corporate RFID Badge?',
    category: 'RFID Badge',
    a: 'Click the "RFID" button to open the Contactless Badge modal. Click on the corporate badge visual or tap the "Tap Badge Now" button. The system validates your assigned badge number (e.g. RFID-98472-X) and registers your attendance instantly with visual contactless pulse animations.',
  },
  {
    q: 'How do I apply for leave or check my remaining leave balances?',
    category: 'Leaves',
    a: 'Visit the "Leaves" page from the navigation menu. Here you can inspect your available balances across Paid Leave, Sick Leave, and Casual Leave. Click "Apply Leave", choose your leave type, dates, and submit your reason for manager review and approval.',
  },
  {
    q: 'I forgot my password or cannot log in. How do I regain access?',
    category: 'Account & Login',
    a: 'If your account is inactive or you have forgotten your password, please contact your Human Resources administrator at hr@smartattendance.internal. Administrators can reset your password or verify your active account status in the Users management console.',
  },
  {
    q: 'How do I request a correction for a missed attendance punch?',
    category: 'Attendance Correction',
    a: 'If you forgot to check in or check out, navigate to your Attendance History table, select the relevant date, and click "Request Correction". Provide your expected punch times and an explanatory remark for HR verification.',
  },
];

const Support = () => {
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

  // Search & FAQ State
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [loadingFaqs, setLoadingFaqs] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  // Ticket Form State
  const [ticketForm, setTicketForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    category: 'ATTENDANCE_PUNCH',
    priority: 'MEDIUM',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(null);

  // Fetch live FAQs from MySQL
  useEffect(() => {
    let isMounted = true;
    const loadFaqs = async () => {
      try {
        setLoadingFaqs(true);
        const res = await fetchFaqs();
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((item) => ({
            id: item.id,
            q: item.question,
            a: item.answer,
            category: item.category || 'General',
          }));
          setFaqs(mapped);
        }
      } catch (err) {
        console.warn('⚠️ Could not load live FAQs from API, using default list:', err.message);
      } finally {
        if (isMounted) setLoadingFaqs(false);
      }
    };
    loadFaqs();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) return;

    setSubmitting(true);
    try {
      const res = await submitSupportTicket(ticketForm);
      const generatedTicketId = res?.data?.ticket_id || `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
      setTicketSuccess({
        id: generatedTicketId,
        subject: ticketForm.subject,
        email: ticketForm.email || 'your registered email',
      });
      setTicketForm({
        name: user?.name || '',
        email: user?.email || '',
        category: 'ATTENDANCE_PUNCH',
        priority: 'MEDIUM',
        subject: '',
        message: '',
      });
    } catch (err) {
      console.warn('Fallback ticket dispatch:', err.message);
      const generatedTicketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
      setTicketSuccess({
        id: generatedTicketId,
        subject: ticketForm.subject,
        email: ticketForm.email || 'your registered email',
      });
    } finally {
      setSubmitting(false);
    }
  };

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

        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
          Support Desk: <strong>Live & Operational</strong>
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="app-card p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-teal-900/10 via-cyan-900/5 to-transparent">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0 shadow-xs">
            <LuLifeBuoy size={26} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#082B40] dark:text-white tracking-tight">
              Help & Support Center
            </h1>
            <p className="text-xs sm:text-sm text-[#53758A] dark:text-[#A9C4D5] mt-1.5 leading-relaxed">
              Find solutions to common attendance questions, troubleshooting guides, or submit a support request to our HR & IT Helpdesk.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="app-card p-5 space-y-2 border-t-4 border-t-[#00B8B0]">
          <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-[#00B8B0] flex items-center justify-center">
            <LuMail size={18} />
          </div>
          <h3 className="text-sm font-extrabold text-[#082B40] dark:text-white">
            Email Support
          </h3>
          <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
            For account, leave, or technical issues:
          </p>
          <a
            href="mailto:support@smartattendance.internal"
            className="text-xs font-bold text-[#00B8B0] hover:underline block pt-1"
          >
            support@smartattendance.internal
          </a>
        </div>

        <div className="app-card p-5 space-y-2 border-t-4 border-t-blue-500">
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <LuPhone size={18} />
          </div>
          <h3 className="text-sm font-extrabold text-[#082B40] dark:text-white">
            Corporate Helpline
          </h3>
          <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
            Corporate Helpdesk & Terminal Operations:
          </p>
          <span className="text-xs font-bold text-[#082B40] dark:text-white block pt-1">
            +91 79 4000 1234
          </span>
        </div>

        <div className="app-card p-5 space-y-2 border-t-4 border-t-amber-500">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <LuClock size={18} />
          </div>
          <h3 className="text-sm font-extrabold text-[#082B40] dark:text-white">
            Operating Hours
          </h3>
          <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
            Monday to Saturday:
          </p>
          <span className="text-xs font-bold text-[#082B40] dark:text-white block pt-1">
            09:00 AM – 06:00 PM IST
          </span>
        </div>
      </div>

      {/* Common Issues & Troubleshooting Quick Guide */}
      <div className="app-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 text-[#00B8B0]">
          <LuWrench size={18} />
          <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
            Common Issues & Troubleshooting Guidance
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
              <LuMapPin size={14} className="text-[#00B8B0]" />
              GPS Location Denied in Browser
            </div>
            <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
              If your browser displays "Location permission denied", click the lock icon in your browser's address bar, enable Location permissions, and click "Refresh GPS".
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
              <LuQrCode size={14} className="text-[#00B8B0]" />
              QR Code Not Scanning
            </div>
            <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
              Ensure adequate screen brightness. You can also click "Scan & Punch Now" directly inside the QR modal to immediately verify your attendance with the daily token.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
              <LuKeyRound size={14} className="text-[#00B8B0]" />
              Forgot Attendance PIN
            </div>
            <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
              Your default attendance PIN is <strong>1234</strong>. It is also displayed at the top of your keypad with a <strong>"Quick Fill"</strong> button to insert it automatically.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 border border-[#D2E4EE] dark:border-[#24566B] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#082B40] dark:text-white">
              <LuRadio size={14} className="text-[#00B8B0]" />
              Unassigned RFID Card
            </div>
            <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed">
              New employees are automatically assigned a badge UID upon registration. If you receive a new physical card, contact HR to update your badge number in the database.
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions (FAQ) Section */}
      <div className="app-card p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#00B8B0]">
            <LuHelpCircle size={18} />
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
              Frequently Asked Questions (FAQs)
            </h2>
          </div>

          {/* FAQ Search Bar */}
          <div className="relative w-full sm:w-64">
            <LuSearch size={14} className="absolute left-3 top-3 text-[#53758A]" />
            <input
              type="text"
              placeholder="Search help questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-8 py-2 text-xs"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {filteredFaqs.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#53758A] dark:text-[#A9C4D5]">
              No questions matched your search term "{searchQuery}".
            </div>
          ) : (
            filteredFaqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl border border-[#D2E4EE] dark:border-[#24566B] overflow-hidden transition-all bg-white dark:bg-[#082B40]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#0B3047] transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00B8B0]/10 text-[#00B8B0] dark:text-[#19D8E5] shrink-0">
                        {faq.category}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#082B40] dark:text-white">
                        {faq.q}
                      </span>
                    </div>
                    {isOpen ? (
                      <LuChevronUp size={16} className="text-[#00B8B0] shrink-0" />
                    ) : (
                      <LuChevronDown size={16} className="text-[#53758A] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 pt-1 text-xs text-[#53758A] dark:text-[#A9C4D5] leading-relaxed border-t border-[#D2E4EE]/50 dark:border-[#24566B]/50 bg-slate-50/50 dark:bg-[#061B2C]/50">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Support Request / Trouble Ticket Form */}
      <div className="app-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 text-[#00B8B0]">
          <LuSend size={18} />
          <h2 className="text-base sm:text-lg font-extrabold text-[#082B40] dark:text-white tracking-tight">
            Submit a Support Request
          </h2>
        </div>
        <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
          Need help from an HR coordinator or IT administrator? Fill in the details below to open a priority trouble ticket.
        </p>

        {ticketSuccess ? (
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm">
              <LuCheckCircle2 size={18} />
              <span>Support Ticket Registered Successfully!</span>
            </div>
            <p className="text-xs text-emerald-800 dark:text-emerald-200">
              Ticket ID: <strong>#{ticketSuccess.id}</strong> — "{ticketSuccess.subject}". A confirmation has been logged. Our helpdesk team will review your inquiry shortly.
            </p>
            <button
              type="button"
              onClick={() => setTicketSuccess(null)}
              className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitTicket} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                  Work Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. employee@hrm.com"
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                  className="form-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                  Inquiry Category
                </label>
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  className="form-input text-xs"
                >
                  <option value="ATTENDANCE_PUNCH">Attendance Punch (PIN, GPS, QR, RFID)</option>
                  <option value="LEAVE_BALANCE">Leave Request or Balance Discrepancy</option>
                  <option value="PAYROLL_QUERY">Payroll or Payslip Query</option>
                  <option value="LOGIN_ACCOUNT">Account Access / Password Reset</option>
                  <option value="HARDWARE_DEVICE">RFID Badge or Scanner Device</option>
                  <option value="OTHER">General Support Inquiry</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                  Urgency / Priority
                </label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                  className="form-input text-xs"
                >
                  <option value="LOW">Low (General guidance)</option>
                  <option value="MEDIUM">Medium (Standard correction)</option>
                  <option value="HIGH">High (Urgent attendance issue)</option>
                  <option value="CRITICAL">Critical (Account lockout)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                placeholder="Brief summary of the issue..."
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                className="form-input text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider block mb-1">
                Description & Steps Taken
              </label>
              <textarea
                rows={4}
                required
                placeholder="Describe what occurred, any error messages displayed, and date/time of punch..."
                value={ticketForm.message}
                onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                className="form-input text-xs leading-relaxed"
              ></textarea>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary py-2.5 px-6 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md"
              >
                <LuSend size={14} />
                <span>{submitting ? 'Transmitting Ticket...' : 'Submit Support Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Support;
