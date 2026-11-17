const { LegalPage, SupportFaq } = require('../models');

const termsSections = [
  {
    id: 'section-1',
    heading: '1. Introduction & Acceptance of Terms',
    icon: 'LuFileText',
    body: 'Welcome to the Smart Attendance System, operated by Smart HRM Enterprise. By creating an account, signing in, logging attendance punches, submitting leave applications, or otherwise accessing this platform, you agree to comply with and be legally bound by these Terms and Conditions.\n\nIf you disagree with any portion of these terms, you must refrain from accessing the application and promptly notify your human resources representative.'
  },
  {
    id: 'section-2',
    heading: '2. User Eligibility and Account Responsibilities',
    icon: 'LuUserCheck',
    body: 'Access to this system is restricted exclusively to authorized personnel with active credentials issued by Smart HRM Enterprise.',
    listItems: [
      'Authorized Personnel Only: You must be an active employee, contractor, HR officer, or designated administrator with credentials issued by Smart HRM Enterprise.',
      'Credential Confidentiality: You are responsible for safeguarding your login password and personal Attendance PIN. Sharing credentials or lending assigned RFID cards to any other individual is strictly prohibited.',
      'Immediate Notification: You must notify system administrators immediately if you suspect compromised credentials, lost RFID badges, or unauthorized account access.'
    ]
  },
  {
    id: 'section-3',
    heading: '3. Attendance Recording Rules & Punch Integrity',
    icon: 'LuShieldAlert',
    body: 'The integrity of time tracking is paramount to company operations, payroll compliance, and trust.',
    callouts: [
      {
        type: 'danger',
        title: 'Strict Ban on Proxy / Buddy Punching',
        text: 'Punching attendance on behalf of another employee, or requesting another person to punch your card, PIN, or QR code, is treated as fraudulent misconduct and grounds for disciplinary action.'
      },
      {
        type: 'warning',
        title: 'No GPS or Token Spoofing',
        text: 'Attempting to spoof GPS coordinates, bypass branch geofence radiuses, inject simulated biometric tokens, or tamper with system clocks is strictly prohibited and captured in audit logs.'
      }
    ]
  },
  {
    id: 'section-4',
    heading: '4. User Responsibilities & Shift Adherence',
    icon: 'LuCheckCircle2',
    body: 'Employees must adhere to scheduled shift timings and record all workplace movements accurately.',
    listItems: [
      'Employees must record attendance promptly at the start and conclusion of each workday and during scheduled breaks.',
      'In the event of an out-of-range geofence condition while working remotely, employees must use the designated "Work From Home (Remote)" option or submit an attendance correction request.',
      'Leave applications must be submitted within designated corporate notice windows prior to taking leave, subject to manager approval.'
    ]
  },
  {
    id: 'section-5',
    heading: '5. Data Records, Audit Trails & Monitoring',
    icon: 'LuLock',
    body: 'All clock-in actions, clock-out actions, device types, timestamps, and geolocation points are recorded into immutable database audit logs. The employer maintains the right to review and verify attendance audit trails for payroll calculations, performance reviews, and statutory compliance.'
  },
  {
    id: 'section-6',
    heading: '6. Service Availability and Limitations',
    icon: 'LuClock',
    body: 'While Smart HRM Enterprise strives for 99.9% uptime, access to the service may occasionally be suspended or restricted for emergency maintenance, software upgrades, or network failures. In the event of system downtime, employees are permitted to submit manual attendance corrections upon service restoration.'
  },
  {
    id: 'section-7',
    heading: '7. Intellectual Property Rights',
    icon: 'LuBuilding2',
    body: 'The Smart Attendance System software, architecture, database schemas, user interfaces, branding, icons, and proprietary algorithms are the exclusive intellectual property of Smart HRM Enterprise. Users receive a revocable, non-exclusive, non-transferable license to access the portal strictly for authorized employment duties.'
  },
  {
    id: 'section-8',
    heading: '8. Account Suspension and Termination',
    icon: 'LuBan',
    body: 'Smart HRM Enterprise reserves the right to suspend or terminate user account access immediately upon employee resignation, termination of contract, suspected security violations, or unauthorized access attempts.'
  },
  {
    id: 'section-9',
    heading: '9. Limitation of Liability',
    icon: 'LuScale',
    body: 'To the maximum extent permitted by law, Smart HRM Enterprise shall not be held liable for indirect, incidental, or consequential damages resulting from network interruptions, device hardware malfunctions, or temporary service outages. Disputed attendance calculations will be verified against verified branch logs and HR policies.'
  },
  {
    id: 'section-10',
    heading: '10. Legal & Compliance Contact',
    icon: 'LuMail',
    body: 'For contractual, legal, or terms-related questions, please direct formal correspondence to our corporate compliance team.',
    contactInfo: {
      department: 'Legal & Human Resources Compliance',
      company: 'Smart HRM Enterprise',
      email: 'hr@smartattendance.internal',
      phone: '+91 79 4000 1234',
      address: 'Ahmedabad Technology Park, Gujarat, India'
    }
  }
];

const privacySections = [
  {
    id: 'section-1',
    heading: '1. Introduction & Purpose',
    icon: 'LuFileText',
    body: 'Smart HRM Enterprise operates the Smart Attendance System to facilitate workforce management, shift scheduling, verified clock-in/clock-out tracking, leave administration, and payroll computations. We are committed to safeguarding the privacy and confidentiality of our employees, contract staff, HR personnel, and system administrators.\n\nBy accessing or using our application, you acknowledge that your personal and workplace data will be processed strictly in accordance with this Privacy Policy and applicable data protection regulations.'
  },
  {
    id: 'section-2',
    heading: '2. Information We Collect',
    icon: 'LuDatabase',
    body: 'To provide precise attendance verification and administrative workflows, we collect the following categories of information:',
    gridCards: [
      {
        icon: 'LuUserCheck',
        title: 'Identity & Employment Data',
        description: 'Full legal name, corporate email address, employee identification code, contact phone number, assigned branch, department, designation, salary bracket, and profile photograph.'
      },
      {
        icon: 'LuClock',
        title: 'Real-Time Punch Telemetry',
        description: 'Timestamp of check-in and check-out, punch verification method (PIN, QR Code, RFID Badge, GPS Geofence), device type, browser user-agent, and IP address.'
      },
      {
        icon: 'LuMapPin',
        title: 'Geolocation & GPS Data',
        description: 'Precise latitude and longitude captured strictly at the moment of attendance check-in/out to confirm branch geofence proximity. We never track your location outside punch interactions.'
      },
      {
        icon: 'LuFileText',
        title: 'Leave & Attendance Records',
        description: 'Leave applications, sick leave notes, attendance correction requests, overtime hours, holiday calendars, and monthly payroll disbursement statements.'
      }
    ]
  },
  {
    id: 'section-3',
    heading: '3. How We Use Your Information',
    icon: 'LuShieldCheck',
    body: 'We collect and process personal and operational data exclusively for legitimate human resources and enterprise management purposes:',
    listItems: [
      'Accurate Time & Attendance Tracking: Accurately logging work hours, break times, shift adherence, and overtime for precise payroll calculations.',
      'Workplace Security & Fraud Prevention: Verifying authentic physical presence at assigned branches and preventing buddy punching or token spoofing.',
      'Leave & Holiday Administration: Facilitating automated leave balance accounting, team approvals, and gazetted holiday synchronizations.',
      'Auditing & Statutory Compliance: Maintaining immutable audit logs required by local labor laws, employment regulations, and corporate security guidelines.'
    ]
  },
  {
    id: 'section-4',
    heading: '4. Data Sharing & Third-Party Disclosure',
    icon: 'LuGlobe',
    body: 'Smart HRM Enterprise respects employee confidentiality and strictly enforces internal data boundaries:',
    listItems: [
      'Zero Commercial Sale: We never sell, lease, monetize, or rent employee data to marketing agencies or third parties.',
      'Authorized Internal Personnel: Access is restricted strictly by Role-Based Access Control (RBAC) to HR officers, payroll accountants, and designated managers.',
      'Statutory & Legal Requirements: We disclose information only when mandated by valid court orders, labor tribunals, or government regulatory bodies.'
    ]
  },
  {
    id: 'section-5',
    heading: '5. Geolocation & Geofencing Privacy Policy',
    icon: 'LuRadio',
    body: 'Our GPS attendance feature is engineered with strict privacy safeguards:',
    callouts: [
      {
        type: 'info',
        title: 'Point-in-Time Verification Only',
        text: 'GPS coordinates are captured exclusively when you click "Check In" or "Check Out" with GPS. The system does NOT perform background tracking or continuous location monitoring.'
      },
      {
        type: 'info',
        title: 'Remote Work Transparency',
        text: 'When working remotely, employees can choose "Work From Home (Remote)" punch which records the remote status transparently without requiring strict office proximity.'
      }
    ]
  },
  {
    id: 'section-6',
    heading: '6. Data Security & Cryptographic Safeguards',
    icon: 'LuLock',
    body: 'We implement enterprise-grade technical and organizational safeguards to protect your personal information:',
    listItems: [
      'Encrypted Storage: Sensitive identifiers and passwords are salted and hashed using bcrypt (10 rounds).',
      'Encrypted Communications: All network communication between the client, backend, and database is secured via TLS 1.3 encryption.',
      'Role-Based Authorization: Dynamic permission controls ensure employees only access their personal records while administrators access authorized management consoles.',
      'Immutable Audit Trails: All critical actions including punch edits, privilege changes, and leave approvals are logged with timestamps and administrator IDs.'
    ]
  },
  {
    id: 'section-7',
    heading: '7. Data Retention & Archival Policies',
    icon: 'LuServer',
    body: 'We retain attendance, leave, and payroll records for the duration of the employee\'s employment and for the minimum statutory period mandated by applicable employment legislation (typically 7 years for payroll and tax audit purposes). Inactive accounts are archived and access is immediately revoked.'
  },
  {
    id: 'section-8',
    heading: '8. User Rights & Data Transparency',
    icon: 'LuEye',
    body: 'Under applicable privacy standards, employees possess the following operational rights:',
    listItems: [
      'Right of Inspection: View complete historical attendance records, leave balances, and monthly payslips via the Employee Portal.',
      'Right of Rectification: Request correction of inaccurate punch times, missing check-outs, or personal details through Attendance Correction requests.',
      'Right to Explanation: Receive clarification on automated late deductions, grace period calculations, or overtime approvals from Human Resources.'
    ]
  },
  {
    id: 'section-9',
    heading: '9. Cookies & Local Storage Practices',
    icon: 'LuFileText',
    body: 'Our portal utilizes browser LocalStorage exclusively for essential session tokens (JWT) and user interface preferences (such as Dark/Light theme mode). We do not use third-party advertising cookies or cross-site tracking technologies.'
  },
  {
    id: 'section-10',
    heading: '10. Policy Updates & Privacy Contact',
    icon: 'LuMail',
    body: 'Smart HRM Enterprise reserves the right to update this policy periodically to reflect operational changes or statutory updates. Material changes will be announced on the dashboard announcement board.\n\nFor questions or privacy concerns, please reach out to our Data Protection Officer.',
    contactInfo: {
      department: 'Data Protection & Privacy Office',
      company: 'Smart HRM Enterprise',
      email: 'privacy@smartattendance.internal',
      phone: '+91 79 4000 1234',
      address: 'Ahmedabad Technology Park, Gujarat, India'
    }
  }
];

const defaultFaqs = [
  {
    question: 'How do I punch attendance using the Digital PIN Keypad?',
    category: 'Attendance',
    sort_order: 1,
    status: 'PUBLISHED',
    answer: 'Navigate to the Attendance page or use the Quick Punch PIN keypad on the Dashboard. Enter your assigned 4-digit PIN (default: 1234) using the on-screen numeric keypad or click the "Quick Fill" button, then click "Check In" or "Check Out". Four teal indicators will illuminate when your PIN is entered.'
  },
  {
    question: 'Why am I seeing "Out of Geofence Range" on GPS clock-in?',
    category: 'GPS Geofence',
    sort_order: 2,
    status: 'PUBLISHED',
    answer: 'The Smart Attendance System verifies that your physical location is within the authorized branch radius (e.g., 300 meters). If you are working remotely or outside the branch radius, simply click the "Punch as Work From Home (Remote)" button inside the modal to mark your punch as Remote Work without being blocked.'
  },
  {
    question: 'How does the Office QR Code scanner work?',
    category: 'QR Code',
    sort_order: 3,
    status: 'PUBLISHED',
    answer: 'Click the "QR" button on your punch terminal. The system automatically fetches today\'s dynamic office QR code token. You can scan the office terminal screen or click "Scan & Punch Now" to instantly record your punch using the active dynamic cryptographic token.'
  },
  {
    question: 'How do I clock in using my corporate RFID Badge?',
    category: 'RFID Badge',
    sort_order: 4,
    status: 'PUBLISHED',
    answer: 'Click the "RFID" button to open the Contactless Badge modal. Click on the corporate badge visual or tap the "Tap Badge Now" button. The system validates your assigned badge number (e.g. RFID-98472-X) and registers your attendance instantly with visual contactless pulse animations.'
  },
  {
    question: 'How do I apply for leave or check my remaining leave balances?',
    category: 'Leaves',
    sort_order: 5,
    status: 'PUBLISHED',
    answer: 'Visit the "Leaves" page from the navigation menu. Here you can inspect your available balances across Paid Leave, Sick Leave, and Casual Leave. Click "Apply Leave", choose your leave type, dates, and submit your reason for manager review and approval.'
  },
  {
    question: 'I forgot my password or cannot log in. How do I regain access?',
    category: 'Account & Login',
    sort_order: 6,
    status: 'PUBLISHED',
    answer: 'If your account is inactive or you have forgotten your password, please contact your Human Resources administrator at hr@smartattendance.internal. Administrators can reset your password or verify your active account status in the Users management console.'
  },
  {
    question: 'How do I request a correction for a missed attendance punch?',
    category: 'Attendance Correction',
    sort_order: 7,
    status: 'PUBLISHED',
    answer: 'If you forgot to check in or check out, navigate to your Attendance History table, select the relevant date, and click "Request Correction". Provide your expected punch times and an explanatory remark for HR verification.'
  },
  {
    question: 'What is the grace period for late arrivals?',
    category: 'Attendance',
    sort_order: 8,
    status: 'PUBLISHED',
    answer: 'The default grace period configured in System Settings is 15 minutes past your assigned shift start time. Check-ins recorded within the grace period are marked as "Present" with full credit. Check-ins after the grace period are marked as "Late".'
  },
  {
    question: 'Can I request attendance history or monthly timesheet exports?',
    category: 'Reports',
    sort_order: 9,
    status: 'PUBLISHED',
    answer: 'Yes! Employees can view and download their monthly attendance summaries directly from the Attendance page. Administrators and HR managers can export complete company, department, or individual records via the Reports console in CSV or Excel format.'
  },
  {
    question: 'How can I submit a support ticket to HR or technical support?',
    category: 'General',
    sort_order: 10,
    status: 'PUBLISHED',
    answer: 'Scroll to the "Submit a Support Ticket" section at the bottom of the Support page. Fill in your category, priority, subject, and detailed message, then click "Submit Support Ticket". A unique tracking ticket ID (e.g. TKT-123456) will be generated and assigned to our HR team.'
  }
];

const seedLegalPagesAndFaqs = async () => {
  try {
    // 1. Seed Legal Pages if empty
    const pageCount = await LegalPage.count();
    if (pageCount === 0) {
      console.log('🌱 Seeding default Terms & Conditions and Privacy Policy...');
      await LegalPage.bulkCreate([
        {
          page_key: 'terms',
          title: 'Terms and Conditions',
          subtitle: 'These Terms and Conditions govern authorized access to and use of the Smart HRM Enterprise Smart Attendance System. Please review them carefully.',
          effective_date: 'November 04, 2026',
          version: '1.0',
          status: 'PUBLISHED',
          content: termsSections
        },
        {
          page_key: 'privacy',
          title: 'Privacy Policy',
          subtitle: 'This Privacy Policy explains how Smart HRM Enterprise collects, uses, protects, and handles personal, operational, and attendance data across the Smart Attendance System platform.',
          effective_date: 'November 04, 2026',
          version: '1.0',
          status: 'PUBLISHED',
          content: privacySections
        }
      ]);
      console.log('✅ Default Legal Pages (terms, privacy) seeded successfully.');
    }

    // 2. Seed Support FAQs if empty
    const faqCount = await SupportFaq.count();
    if (faqCount === 0) {
      console.log('🌱 Seeding default Support FAQs...');
      await SupportFaq.bulkCreate(defaultFaqs);
      console.log('✅ Default Support FAQs seeded successfully.');
    }
  } catch (error) {
    console.error('⚠️ [Legal & Support Seeding Notice]:', error.message);
  }
};

module.exports = {
  seedLegalPagesAndFaqs,
  termsSections,
  privacySections,
  defaultFaqs
};
