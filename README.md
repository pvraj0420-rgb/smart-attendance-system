# 🏢 SMART ATTENDANCE & HRM SYSTEM (ENTERPRISE EDITION)

### Complete Technical Documentation, Architecture Guide & Setup Manual

**React.js (Vite) | Node.js (Express.js) | Sequelize ORM | MySQL 8.0 & MySQL Workbench | 3-Tier RBAC**

---

## 📌 1. Project Overview

The **Smart Attendance & HRM System** is an enterprise-grade, full-stack human resource management and workforce attendance tracking platform. Built for modern organizations, it provides end-to-end management of employees, attendance across four secure digital modalities, leave administration, automated payroll calculation, real-time analytics, and immutable security audit logs.

### 🌟 Key Modalities & Features:
1. **Multi-Modal Attendance Tracking**:
   - **One-Click Manual Punch**: First-class direct check-in/out with live status transitions.
   - **Encrypted Dynamic QR Code**: 5-minute time-bound branch-specific QR generation and camera scanner.
   - **GPS Geofencing**: Browser Geolocation API calculating Haversine distance against branch coordinates.
   - **RFID Smart Card**: Badge UID identification with hardware simulator.
2. **Strict 3-Tier Role-Based Access Control (RBAC)**:
   - **👑 Super Admin**: Full system governance, settings, audit trails, and deletion rights.
   - **🛡️ HR Department**: Staff management, attendance overrides, leave approvals, payroll, reports.
   - **👤 Employee**: Personal attendance, leave requests, holiday calendar, payslips, profile, AI assistant.
3. **Automated Cron Schedulers (IST - Asia/Kolkata)**:
   - `09:15 AM`: Automated Late Arrival Detection (15-min grace period).
   - `10:00 AM`: Absent Cut-Off Rule Execution.
   - `06:00 PM`: End-of-Day Working Hours & Overtime Engine.
4. **Dynamic Data & Zero Hardcoding**:
   - Dynamic database-driven entities, live holiday calendar integrations, and configurable corporate policies.

---

## 🛡️ 2. 3-Tier Role-Based Access Control (RBAC) Matrix

| Module / Capability | 👑 Super Admin (`admin`) | 🛡️ HR Department (`hr_admin`) | 👤 Employee (`employee`) |
| :--- | :---: | :---: | :---: |
| **System Settings & Policy Configuration** | **Full Access** (Read / Write / Delete) | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Security Audit Logs & Login Trails** | **Full Access** (Read / Export) | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Master Entity Deletions (Depts/Branches/Shifts)** | **Full Access** | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Manual Scheduler Triggers (Cron/Cutoff)** | **Full Access** | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Employee Directory & CSV Bulk Import** | **Full Access** | **Full Access** (Create / Edit / Import) | ❌ **Forbidden (403)** |
| **Attendance Monitoring & Manual Corrections** | **Full Access** | **Full Access** (Approve / Override) | ❌ **Forbidden (403)** |
| **Leave Management & Approval Workflows** | **Full Access** | **Full Access** (Approve / Reject) | ❌ **Forbidden (403)** |
| **Monthly Payroll Calculation & Generation** | **Full Access** | **Full Access** (Generate / Update) | ❌ **Forbidden (403)** |
| **Department Reports & Performance Analytics** | **Full Access** | **Full Access** | ❌ **Forbidden (403)** |
| **Company Holiday Calendar** | **Full Access** | **Full Access** | 👁️ **View Only** |
| **Attendance Punching (Manual, GPS, QR, RFID)** | Self-Service | Self-Service | **Self-Service Only** |
| **Personal Leaves, Payslips & AI Assistant** | Self-Service | Self-Service | **Self-Service Only** |

---

## 🏗️ 3. System Architecture

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                       USERS                                            │
│            👑 Super Admin     |     🛡️ HR Department     |     👤 Employee             │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                  FRONTEND (PORT 3000)                                  │
│                                     React 18 + Vite                                    │
│                                                                                        │
│   👑 Super Admin / HR Portal                      👤 Employee Self-Service Portal       │
│   ├── KPI Summary & Attendance Trends             ├── One-Click Check-In / Check-Out   │
│   ├── Employee Master Directory & Import          ├── My Attendance History & Status   │
│   ├── Branch GPS Geofences & Shifts               ├── Apply & Track Leave Requests     │
│   ├── Live Attendance Monitoring & Override       ├── View & Download Payslips         │
│   ├── Leave Review & Approval Flow                ├── Live Holiday Calendar            │
│   ├── Automated Payroll Generator                 ├── AI Natural Language HR Chatbot   │
│   ├── AI Predictive Insights & Absenteeism        └── Digital Identity & Profile       │
│   └── System Settings & Security Logs (Admin only)                                     │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                 Axios REST API (JWT Bearer)
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                  BACKEND (PORT 5000)                                   │
│                                  Node.js + Express.js                                  │
│                                                                                        │
│   Middleware Pipeline:                                                                 │
│   ├── Helmet (Security Headers)                                                        │
│   ├── CORS (Cross-Origin Resource Sharing)                                             │
│   ├── JWT Auth Middleware (`verifyToken`)                                              │
│   └── RBAC Middlewares (`requireSuperAdmin`, `requireHR`, `requireEmployee`)           │
│                                                                                        │
│   Automated Cron Jobs (Asia/Kolkata IST):                                              │
│   ├── 09:15 AM: Mark Late Arrivals (>15 min grace period)                              │
│   ├── 10:00 AM: Mark Cut-off Absents                                                   │
│   └── 06:00 PM: Calculate Daily Working Hours & Overtime                               │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                      Sequelize ORM
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE LAYER (PORT 3306)                                │
│                              MySQL 8.0 & MySQL Workbench                               │
│                                                                                        │
│   Core Tables: users, employees, roles, permissions, role_permissions, departments,    │
│   designations, branches, shifts, attendance, attendance_logs, attendance_corrections, │
│   leave_types, leaves, holidays, payroll, notifications, announcements, employee_docs, │
│   rfid_cards, qr_tokens, settings, audit_logs, login_logs                              │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ 4. Database Schema & Migrations

The database is structured into 20 organized Sequelize migrations running sequentially on MySQL:

```text
backend/src/migrations/
├── 001-create-roles.js
├── 002-create-permissions.js
├── 003-create-role-permissions.js
├── 004-create-departments.js
├── 005-create-designations.js
├── 006-create-branches.js
├── 007-create-shifts.js
├── 008-create-employees.js
├── 009-create-users.js
├── 010-create-attendance.js
├── 011-create-attendance-logs.js
├── 012-create-attendance-corrections.js
├── 013-create-leave-types.js
├── 014-create-leaves.js
├── 015-create-holidays.js
├── 016-create-payroll.js
├── 017-create-notifications.js
├── 018-create-announcements.js
├── 019-create-employee-documents.js
├── 020-create-rfid-cards.js
├── 021-create-qr-tokens.js
├── 022-create-settings.js
├── 023-create-audit-logs.js
└── 024-create-login-logs.js
```

---

## 🚀 5. Quick Start & Installation Guide

### Step 1: Prerequisites
* **Node.js**: v18.0.0+ installed
* **npm**: v9.0.0+ installed
* **MySQL Server**: v8.0+ running on port `3306` (or accessible via MySQL Workbench)

---

### Step 2: Database Setup (MySQL Workbench)
Open **MySQL Workbench** or your MySQL command line client and execute:

```sql
CREATE DATABASE IF NOT EXISTS attendance_system;
```

---

### Step 3: Backend Configuration & Startup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Check or configure `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   DB_DIALECT=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=attendance_system
   DB_USER=root
   DB_PASSWORD=root
   JWT_SECRET=smart_attendance_secret_jwt_key_2026
   JWT_EXPIRES_IN=7d
   DEFAULT_TIMEZONE=Asia/Kolkata
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run Database Migrations:
   ```bash
   npm run migrate
   ```
5. *(Optional)* Seed initial database records:
   ```bash
   npm run seed
   ```
6. Start the Backend API Server:
   ```bash
   npm start
   ```
   *The backend will start on `http://localhost:5000` with the API base at `http://localhost:5000/api`.*

---

### Step 4: Frontend Configuration & Startup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The application will open in your browser at `http://localhost:3000`.*

---

## 🔑 6. Verified Demo Credentials

The login screen includes dedicated role selector tabs and quick-fill buttons for instant testing:

| Role Level | Email Address | Password | Role Badge | Initial Portal |
| :--- | :--- | :--- | :--- | :--- |
| **👑 Super Admin** | `admin@hrm.com` | `password123` | `👑 Super Admin` | `/admin/dashboard` |
| **🛡️ HR Department** | `hr@example.com` | `password123` | `🛡️ HR Manager` | `/admin/dashboard` |
| **👤 Employee** | `alex@hrm.com` | `password123` | `👤 Employee` | `/employee/dashboard` |

---

## 📡 7. REST API Reference

### 🔐 Authentication & Session (`/api/auth`)
| HTTP Method | Route | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Universal email/password authentication |
| `POST` | `/api/auth/google` | Public | Google OAuth SSO token verification |
| `POST` | `/api/auth/register`| Public | Self-registration endpoint |
| `GET` | `/api/auth/me` | Authenticated | Retrieve active authenticated profile |
| `POST` | `/api/auth/logout` | Authenticated | Terminate session & log audit event |

---

### 👑 Super Admin Exclusive Endpoints (`/api/admin`)
| HTTP Method | Route | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/settings` | 👑 Super Admin | Retrieve global system configuration |
| `PUT` | `/api/admin/settings` | 👑 Super Admin | Update operational thresholds & policies |
| `GET` | `/api/admin/logs/audit` | 👑 Super Admin | View immutable security audit logs |
| `GET` | `/api/admin/logs/login` | 👑 Super Admin | View user login history & IP tracking |
| `DELETE`| `/api/admin/employees/:id` | 👑 Super Admin | Permanently delete employee profile |
| `DELETE`| `/api/admin/departments/:id`| 👑 Super Admin | Delete organizational department |
| `DELETE`| `/api/admin/branches/:id` | 👑 Super Admin | Delete branch & GPS geofencing radius |
| `DELETE`| `/api/admin/shifts/:id` | 👑 Super Admin | Delete organizational shift |
| `POST` | `/api/admin/scheduler/mark-late` | 👑 Super Admin | Trigger manual late arrival check |
| `POST` | `/api/admin/scheduler/cutoff-absent` | 👑 Super Admin | Trigger manual cut-off absent evaluation |
| `POST` | `/api/admin/scheduler/calc-hours` | 👑 Super Admin | Trigger manual working hours calculation |

---

### 🛡️ HR Management Endpoints (`/api/admin`)
| HTTP Method | Route | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | 🛡️ HR & Admin | Organization-wide KPI statistics & charts |
| `GET / POST` | `/api/admin/employees` | 🛡️ HR & Admin | List all staff / Register new employee |
| `POST` | `/api/admin/employees/import` | 🛡️ HR & Admin | Bulk CSV employee roster import |
| `PUT` | `/api/admin/employees/:id` | 🛡️ HR & Admin | Update employee personal/job details |
| `GET` | `/api/admin/attendance` | 🛡️ HR & Admin | Real-time attendance log monitoring |
| `POST` | `/api/admin/attendance/manual` | 🛡️ HR & Admin | Admin manual punch override / correction |
| `GET / PUT` | `/api/admin/leaves` | 🛡️ HR & Admin | View and approve/reject leave requests |
| `GET / POST` | `/api/admin/payroll` | 🛡️ HR & Admin | Generate & finalize monthly payrolls |
| `GET` | `/api/admin/reports/attendance` | 🛡️ HR & Admin | Export attendance & payroll CSV reports |
| `GET` | `/api/admin/ai/insights` | 🛡️ HR & Admin | AI absenteeism forecasting & insights |
| `GET / POST` | `/api/admin/announcements` | 🛡️ HR & Admin | Publish organization announcements |

---

### 👤 Employee Self-Service Endpoints (`/api/employee`)
| HTTP Method | Route | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/employee/dashboard` | 👤 Employee | Today's punch status, KPIs & quick stats |
| `POST` | `/api/employee/attendance/check-in` | 👤 Employee | Perform Manual Check-In |
| `POST` | `/api/employee/attendance/check-out`| 👤 Employee | Perform Manual Check-Out & calculate hours |
| `POST` | `/api/employee/attendance/gps` | 👤 Employee | Submit GPS geofenced attendance punch |
| `POST` | `/api/employee/attendance/qr` | 👤 Employee | Submit scanned QR token punch |
| `POST` | `/api/employee/attendance/rfid` | 👤 Employee | Submit RFID badge punch |
| `GET` | `/api/employee/attendance/my` | 👤 Employee | View personal attendance log history |
| `GET` | `/api/employee/leaves/my` | 👤 Employee | View leave quota balances & applications |
| `POST` | `/api/employee/leaves/apply` | 👤 Employee | Submit new leave application |
| `GET` | `/api/employee/payroll/my` | 👤 Employee | View monthly payslips & net breakdowns |
| `GET` | `/api/employee/holidays` | 👤 Employee | View company & national holiday calendar |
| `POST` | `/api/employee/ai/chat` | 👤 Employee | Natural language HR attendance assistant |

---

## 🧪 8. Automated RBAC Security Verification

Run the built-in automated RBAC compliance test script:

```bash
cd backend
node test_rbac.js
```

### Expected Output:
```text
===============================================================
     SMART HRM - 3-TIER RBAC END-TO-END SECURITY VERIFICATION   
===============================================================

👑 1. Testing Super Admin (admin@hrm.com):
   ✓ Login Token Acquired
   ✓ System Settings Access: Status 200 (ALLOWED)
   ✓ Employee Directory Access: Status 200 (ALLOWED)

🛡️ 2. Testing HR Department (hr@example.com):
   ✓ Login Token Acquired
   ✓ Employee Directory Access: Status 200 (ALLOWED)
   ✓ System Settings Access: Status 403 (SECURELY FORBIDDEN (403))

👤 3. Testing Employee Self-Service (alex@hrm.com):
   ✓ Login Token Acquired
   ✓ Employee Portal Access: Status 200 (ALLOWED)
   ✓ Admin/HR Endpoints Access: Status 403 (SECURELY FORBIDDEN (403))

===============================================================
🎉 ALL 3 TIERS COMPLY WITH SYSTEM ACCESS AND PERMISSIONS RIGOROUSLY!
===============================================================
```

---

## 📦 9. Production Build Verification

To test and verify the frontend production bundle:

```bash
cd frontend
npm run build
```

The build will generate optimized assets in `dist/` with 0 warnings or errors.

---

## 📄 10. License

This project is licensed under the **MIT License**.
