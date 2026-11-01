# 🏢 SMART ATTENDANCE & HRM SYSTEM (ENTERPRISE EDITION)

### Complete Technical Documentation, Architecture Guide & Setup Manual

**React.js (Vite) | Node.js (Express.js) | Sequelize ORM | MySQL 8.0 & MySQL Workbench | 3-Tier RBAC**

---

## 📌 1. Project Overview

The **Smart Attendance & HRM System** is an enterprise-grade, full-stack human resource management and attendance tracking platform. Built for modern organizations, it provides end-to-end employee lifecycle management, multi-modal attendance tracking, role-based targeted notifications, a permanent festival master with international holiday calendar support, automated leave and payroll administration, real-time analytics, and immutable security audit logs.

### 🌟 Key Modalities & System Highlights:

1. **Option 6 — Teal-Blue Corporate Theme & Reference Image-Based UI/UX**:
   - **Unified Corporate Palette**: Navigation and backgrounds (`#061B2C`), dark navy surfaces (`#082B40`), secondary dark surfaces (`#0B3047`), teal primary accent (`#00B8B0`), bright cyan accent highlights (`#19D8E5`), border tokens (`#24566B`), and light surface contrast (`#F2FAFD`).
   - **Strict Visual Isolation**:
     - **Login & Registration Pages**: 100% preserved and untouched using `.corporate-auth-root` and `auth-theme.css`, featuring split branding card layouts and quick role autofill buttons (`👑 Admin`, `🛡️ HR`, `👤 Employee`).
     - **Authenticated Internal Pages**: Scoped via `.authenticated-app-root` and `authenticated-theme.css`, ensuring zero style leakage between auth and internal portals.
   - **Modern Dashboard & Terminal Components**:
     - **Employee Dashboard**: Live digital clock, real-time `• On Duty` cyan status pill, 4 top metric cards, Quick Punch circular indicator with action buttons (Check In, Check Out, Break), and Recent Attendance Logs table.
     - **Digital Punch Terminal (`/employee/attendance`)**: Full 3×4 numeric keypad, 4 PIN entry dots (`• • • •`), lock banner, right-hand stacked action cards, and attendance log table.
     - **Analytics & Reports (`/admin/reports`)**: Curved spline SVG Attendance Trend area chart with teal-cyan gradient fill, circular Donut summary chart with 90.9% center adherence metric, and working hours bar chart.

2. **Persistent Role-Based Notification System**:
   - **Strict Server Derivation**: Sender identity (`sender_id`, `sender_name`, `sender_role`) is derived solely from verified JWT tokens (`req.user`), completely ignoring client-submitted sender metadata.
   - **Flexible Targeting Modes**: Broadcast notices to **All Employees**, **All HR Personnel** (Admin-only privilege), or target a **Specific Employee by Employee ID** (`EMP-XXXX`).
   - **Real-Time Recipient Validation**: Instant backend lookup (`/api/notifications/validate-employee/:code`) verifying employee existence, full name, department, and active status before dispatch.
   - **Interactive Bell & Popup Preview**: Reference image-aligned Header with notification bell icon, unread counter badge, subtle idle indicator dot, pop-up preview dropdown with category icons (`Calendar`, `AlertCircle`, `Megaphone`, `Bell`), inline mark-as-read, and full details modal.
   - **Full Notification Portals**: Dedicated portals for Admin (`/admin/notifications`) with compose form, filter tabs, feed list, and Employees (`/employee/notifications`).
   - **MySQL Persistence & Idempotency**: Individual read timestamps (`read_at`), read flags (`is_read`), and duplicate dispatch suppression within a 30-second window.

3. **Permanent Festival Master & International Holiday Calendar**:
   - **Regional Jurisdictions**: Pre-configured for Gujarat, India (`IN`, `GJ`) as the primary jurisdiction.
   - **International Observance Support**: UN-recognized International Observances (e.g. Earth Day, International Women's Day, World Environment Day), National Holidays, Religious Festivals, Regional/State Holidays, and Company Approved Days Off.
   - **Attendance Policy Protection**: Observances remain purely informational and **never** trigger attendance penalties or alter working hours. Approved company & public holidays excuse shifts automatically.
   - **Permanent Master with Yearly Generator**: Automatically generates valid holiday calendars across multiple years (e.g., 2024 through 2030) with one-click external provider synchronization.

4. **Multi-Modal Attendance Engine**:
   - **PIN-Based Digital Keypad**: Interactive 3×4 numeric keypad with live PIN dots and status confirmation.
   - **One-Click Manual Punch**: Quick check-in, check-out, and break logging with instant status transitions.
   - **Encrypted Dynamic QR Code**: 5-minute time-bound branch-specific dynamic QR token generator and scanner.
   - **GPS Geofencing**: Browser Geolocation API calculating Haversine distance against branch coordinates and radius.
   - **RFID Smart Card**: Badge UID identification with hardware simulator.

5. **Production Dynamic Role-Based Access Control (RBAC) Engine**:
   - **5-Tier Precedence Architecture**:
     1. Protected Super Admin security bypass (`role === 'admin' || role_id === 3`).
     2. Explicit Individual User `DENY` (strictly overrides role-level ALLOW).
     3. Explicit Individual User `ALLOW` (grants access even if role denies it).
     4. Assigned Role Permissions (inherited from role matrix).
     5. Default `DENY` (zero-trust security baseline).
   - **User-Level Overrides (`user_permissions` table)**: Allows custom permission assignment (`ALLOW` or `DENY`) to individual employees without modifying the shared role for other staff.
   - **Granular Permission Registry**: 42 system permissions categorized across 11 modules (Dashboard, Employee Management, Attendance, Leave, Holiday, Payroll, Notifications, Reports, User Management, Role Management, System Settings/Audit Logs).
   - **Centralized Permission Engine (`permissionService.js`)**: Real-time permission evaluation with in-memory caching and immediate cache invalidation upon any role/permission edit.
   - **Security Hardening**:
     - Public registration strictly forces `employee` role (`role_id: 2`), preventing privilege escalation.
     - Attendance punch hijacking prevention verifies `req.user.employee_id` unless granted `attendance.manual.override`.
     - Employee directory isolation protects organization-wide staff records (`employee.view`).
     - Payslip IDOR protection verifies ownership or requires `payroll.view`.
     - Super Admin role (ID 3) protected against accidental deletion or modification.
   - **Unified Administrative UI (`RolesPermissions.jsx`)**: 2-tab interface featuring the Role Permission Matrix and User Access Management with interactive 3-state overrides (`INHERIT`, `ALLOW`, `DENY`) and real-time effective preview.
   - **Automated Verification Suite (`test_rbac.js`)**: 20 comprehensive end-to-end security scenarios (43 distinct assertions) testing positive access, negative blocks, override precedence, and data isolation.

---

## 🛠️ 2. Technology Stack

### Frontend
- **Framework**: React 18.3.1
- **Build Tool**: Vite 5.4.21
- **Styling**: Tailwind CSS 3.4.19 + Option 6 Scoped CSS Tokens (`authenticated-theme.css` & `auth-theme.css`)
- **Routing**: React Router DOM 7.18.4
- **Icons**: Lucide React 0.395.0
- **Charts & Visualizations**: Recharts 2.12.7
- **HTTP Client**: Axios 1.7.2

### Backend
- **Runtime**: Node.js (v18+)
- **Web Framework**: Express.js 4.19.2
- **ORM**: Sequelize 6.37.3 / Sequelize CLI 6.6.2
- **Database**: MySQL 8.0 (compatible with MySQL Workbench and MariaDB)
- **Authentication**: JSON Web Tokens (jsonwebtoken 9.0.2) + bcryptjs 2.4.3
- **Security & Headers**: Helmet 8.3.0, CORS 2.8.5
- **Task Scheduling**: node-cron 4.6.0 (Timezone: `Asia/Kolkata`)
- **Holiday Provider**: `date-holidays` 3.36.1 with Nager.Date fallback adapter

---

## 📂 3. Folder Structure

```text
attendance-system/
├── backend/
│   ├── src/
│   │   ├── config/             # Database connection & Sequelize configuration
│   │   ├── controllers/        # Notification, Holiday, Admin, Employee, Auth controllers
│   │   ├── jobs/               # Cron schedulers (attendanceScheduler, holidaySyncJob)
│   │   ├── middleware/         # JWT verification & 3-Tier RBAC middleware
│   │   ├── migrations/         # Database migrations
│   │   ├── models/             # Sequelize models (Notification, Holiday, User, Employee, etc.)
│   │   ├── routes/             # Express API routes (admin, employee, api, auth)
│   │   ├── scripts/            # Database schema updates & automated test suites
│   │   │   ├── testNotificationSystem.js  # Role-based notification test suite
│   │   │   ├── testHolidaySystem.js       # Holiday calendar & duplicate test suite
│   │   │   └── updateSystemSchema.js      # Schema column additions & festival seeder
│   │   ├── seeders/            # Database seed scripts for initial demo records
│   │   ├── services/           # Holiday service, provider adapters, attendance engine
│   │   └── server.js           # Main Express server entry point
│   ├── package.json
│   └── test_rbac.js            # Automated RBAC security suite
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Header, Sidebar, Keypad, Modals, Navbars
│   │   │   ├── dashboard/      # StatCard, RecentActivities, QuickActions, AttendanceChart, etc.
│   │   │   ├── layout/         # Header.jsx (Bell popup, details modal), Sidebar, Footer
│   │   │   ├── ManualPunchModal.jsx
│   │   │   └── MobileBottomNav.jsx
│   │   ├── context/            # AuthContext (login, register, token management)
│   │   ├── layouts/            # AdminLayout and EmployeeLayout
│   │   ├── pages/
│   │   │   ├── Auth/           # Login.jsx, Register.jsx, CorporateBrandPanel.jsx, auth-theme.css
│   │   │   ├── admin/          # Notifications, Holidays, Employees, Attendance, Reports, Leaves, etc.
│   │   │   ├── employee/       # Dashboard, Attendance, Holidays, Leaves, Notifications, MyPayroll
│   │   │   └── common/         # Profile.jsx (parameters, edit personal info, change password)
│   │   ├── routes/             # ProtectedRoute and AppRoutes configuration
│   │   ├── services/           # Axios API services (adminService, employeeService, holidayApi)
│   │   └── styles/
│   │       ├── index.css
│   │       └── authenticated-theme.css  # Option 6 Teal-Blue Corporate design tokens
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 🛡️ 4. 3-Tier Role-Based Access Control (RBAC) Matrix

| Module / Capability | 👑 Super Admin (`admin`) | 🛡️ HR Department (`hr_admin`) | 👤 Employee (`employee`) |
| :--- | :---: | :---: | :---: |
| **System Settings & Policy Configuration** | **Full Access** (Read / Write / Delete) | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Security Audit Logs & Login Trails** | **Full Access** (Read / Export) | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Send Notifications to All Staff** | **Full Access** | **Full Access** | ❌ **Forbidden (403)** |
| **Send Notifications to All HR Personnel** | **Full Access** | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Send Targeted Notice by Employee ID** | **Full Access** | **Full Access** | ❌ **Forbidden (403)** |
| **View Received Notifications & Mark Read** | **Full Access** | **Full Access** | **Full Access** |
| **Delete Notification Records** | **Full Access** | **Sender Only** | ❌ **Forbidden (403)** |
| **Publish Custom Holiday & Announcement** | **Full Access** | **Full Access** | ❌ **Forbidden (403)** |
| **Synchronize External Holiday Calendars** | **Full Access** | **Full Access** | ❌ **Forbidden (403)** |
| **Delete Holiday Records** | **Full Access** | ❌ **Forbidden (403)** | ❌ **Forbidden (403)** |
| **Attendance Monitoring & Manual Corrections** | **Full Access** | **Full Access** (Approve / Override) | ❌ **Forbidden (403)** |
| **Leave Management & Approval Workflows** | **Full Access** | **Full Access** (Approve / Reject) | ❌ **Forbidden (403)** |
| **Monthly Payroll Calculation & Generation** | **Full Access** | **Full Access** (Generate / Update) | ❌ **Forbidden (403)** |
| **PIN Keypad & Multi-Modal Attendance Punching** | Self-Service | Self-Service | **Self-Service Only** |

---

## 🎨 5. Option 6 — Teal-Blue Corporate Design Specification

### Primary Color Tokens
- **Deep Navy Background**: `#061B2C` (Used for sidebar navigation, modals backdrops, and deep dark surfaces)
- **Dark Navy Surface**: `#082B40` (Used for header surfaces, dropdown cards, and dark containers)
- **Secondary Dark Surface**: `#0B3047` (Used for elevated cards, active items, and hovered states)
- **Teal Primary Accent**: `#00B8B0` (Hover: `#009E97`, active buttons, primary highlights)
- **Bright Cyan Accent**: `#19D8E5` (Active tabs, focus rings, pulse status indicators)
- **Borders & Separators**: `#24566B` / `#00B8B033`
- **Light Surfaces**: `#F2FAFD` (Page background in light contrast mode) and `#FFFFFF` (White cards)
- **Text on Dark**: `#F8FAFC` (Primary titles), `#A9C4D5` (Secondary labels and descriptions), `#6A8EAA` (Muted captions)

### Component Stylings
- **Header Actions**: Clean theme toggle icon button (`Sun`/`Moon`), Notification Bell with `#00B8B0` unread badge and subtle reference image dot indicator, and User Profile avatar with green online status dot (`•`).
- **Cards (`.app-card`)**: Consistent rounded corners (`rounded-2xl`), subtle shadows, and borders matching `#24566B` in dark mode.
- **Buttons**: Primary actions in `#00B8B0` with `#009E97` hover and subtle teal shadow rings; secondary actions in neutral/navy styling.

---

## 🔔 6. Notification System Architecture

### Data Model (`Notification.js`)
| Field Name | Type | Description |
| :--- | :--- | :--- |
| `id` | `INTEGER` (PK, Auto-inc) | Unique notification identifier |
| `user_id` | `INTEGER` (Nullable) | Target user ID (`NULL` for company-wide broadcasts) |
| `recipient_employee_code`| `STRING(50)` (Nullable) | Specific employee target code (e.g. `EMP-1002`) |
| `recipient_name` | `STRING(100)` (Nullable) | Snapshot of recipient's full name at send time |
| `sender_id` | `INTEGER` (Nullable) | Authenticated user ID derived from token |
| `sender_name` | `STRING(100)` (Nullable) | Authenticated sender name |
| `sender_role` | `STRING(50)` (Nullable) | Role level (`ADMIN`, `HR`, `SYSTEM`) |
| `target_type` | `STRING(50)` | `ALL_EMPLOYEES`, `ALL_HR`, `SPECIFIC_EMPLOYEE` |
| `title` | `STRING(150)` (Required) | Notification headline |
| `message` | `TEXT` (Required) | Full notification body text |
| `category` | `STRING(50)` | `GENERAL`, `ANNOUNCEMENT`, `ATTENDANCE`, `HOLIDAY`, `URGENT` |
| `priority` | `STRING(20)` | `LOW`, `NORMAL`, `HIGH`, `URGENT` |
| `is_read` | `BOOLEAN` | Read status (default `false`) |
| `read_at` | `DATETIME` (Nullable) | Exact timestamp when marked read |
| `related_id` | `INTEGER` (Nullable) | Linked holiday ID or attendance reference |

### Delivery & Targeting Rules:
1. **Deriving Identity**: The backend extracts `req.user.id`, `req.user.name`, and `req.user.role` from the verified JWT. Frontend-submitted sender metadata is strictly ignored.
2. **Employee Code Lookup**: When `target_type === 'SPECIFIC_EMPLOYEE'`, backend queries `Employee` where `employee_code = code`. If inactive or non-existent, it returns HTTP 404. It automatically links the associated `User.id` for recipient inbox delivery.
3. **Idempotency Protection**: Repeated dispatches with identical title, message, sender, and target within 30 seconds are rejected with HTTP 429 (`Duplicate notification detected`).
4. **Header Bell & Popup Preview**:
   - Polls `/api/notifications/unread-count` and `/api/notifications/unread`.
   - Displays unread counter badge.
   - Dropdown displays recent items with category badges (`Calendar`, `AlertCircle`, `Megaphone`, `Bell`), sender tags, date/time, and "Mark all read" button.
   - Clicking opens the full **Notification Details Modal** displaying complete message, sender info, priority, and link to calendar.

---

## 📅 7. Permanent Festival Master & International Holiday Calendar

### Scope & Category Breakdown:
- **Jurisdiction Scopes**:
  - `Global / International`: UN Observances celebrated worldwide (e.g. Earth Day, International Women's Day).
  - `Country`: National holidays observed across India (e.g. Republic Day, Independence Day).
  - `State / Province`: Regional holidays specific to Gujarat (e.g. Uttarayan, Gujarat Day).
  - `Company`: Internal corporate holidays and approved company days off.
- **Categories**:
  - `Public Holiday`: Statutory government gazetted holidays.
  - `International Observance`: Informational observances (do not trigger absent mark).
  - `National Holiday`: Country-wide celebrations.
  - `Regional and State Holidays`: Gujarat-specific festivals.
  - `Company Holiday`: Approved corporate off-days.
  - `Optional Holiday`: Restricted/optional religious leaves.

### Attendance Engine Protection:
- The attendance scheduler queries `holidayService.isHoliday(date)`.
- `isHoliday` returns `true` ONLY for records where:
  - `status === 'ACTIVE'`
  - `publish_status === 'PUBLISHED'`
  - `is_optional === false`
  - `category !== 'International Observance'`
- **Result**: International observances remain informational on the calendar and **never** penalize an employee or mark an absence.

---

## 🚀 8. Quick Start & Setup Guide

### Step 1: Prerequisites
* **Node.js**: v18.0.0+
* **npm**: v9.0.0+
* **MySQL Server**: v8.0+ running on port `3306`

### Step 2: Database Initialization
Open MySQL Workbench or your terminal and execute:
```sql
CREATE DATABASE IF NOT EXISTS attendance_system;
```

### Step 3: Database Restore / Migrations & Seeding
**Option A (Fastest) — Restore from complete database backup file:**
```bash
mysql -u root -proot1234 attendance_system < database_backup.sql
```
*`database_backup.sql` contains the complete schema and all verified seed data for all 25 tables.*

**Option B — Run schema initialization script:**
```bash
cd backend
node src/scripts/updateSystemSchema.js
```

**Generate Fresh Database Backup Anytime:**
```bash
cd backend
npm run db:backup
```

### Step 4: Backend Configuration
Configure `backend/.env`:
```env
PORT=8000
NODE_ENV=development
TZ=Asia/Kolkata
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=attendance_system
DB_USER=root
DB_PASSWORD=root
JWT_SECRET=smart_attendance_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
HOLIDAY_REGION=IN
FRONTEND_URL=http://localhost:5173
```

Start the backend:
```bash
npm run dev
```

### Step 5: Frontend Startup
```bash
cd frontend
npm run dev
```
*Frontend runs at `http://localhost:5173`.*

---

## 🔑 9. Verified Demo Credentials

| Role Level | Email Address | Password | Role Badge | Initial Portal |
| :--- | :--- | :--- | :--- | :--- |
| **👑 Super Admin** | `admin@hrm.com` | `password123` | `👑 Super Admin` | `/admin/dashboard` |
| **🛡️ HR Department** | `hr@example.com` | `password123` | `🛡️ HR Manager` | `/admin/dashboard` |
| **👤 Employee (Alex Rivera)** | `alex@hrm.com` | `password123` | `👤 Employee` (EMP-1002) | `/employee/dashboard` |
| **👤 Employee (Priya Sharma)**| `priya@hrm.com`| `password123` | `👤 Employee` (EMP-1003) | `/employee/dashboard` |

---

## 📡 10. REST API Reference

### 🔔 Notifications (`/api/notifications`)
| HTTP Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications/my` | Authenticated | My notifications (scoped to user & broadcasts) |
| `GET` | `/api/notifications/unread` | Authenticated | Latest 15 unread notifications |
| `GET` | `/api/notifications/unread-count` | Authenticated | Count of unread notices for Header bell badge |
| `GET` | `/api/notifications/validate-employee/:code` | Authenticated | Verify employee code & return name before sending |
| `POST` | `/api/notifications` | 🛡️ HR & Admin | Send targeted notification (Role-enforced) |
| `PUT` | `/api/notifications/:id/read` | Authenticated | Mark individual notification as read (with timestamp) |
| `PUT` | `/api/notifications/read-all` | Authenticated | Mark all notifications as read for current user |
| `DELETE` | `/api/notifications/:id` | 👑 Admin / Sender | Delete notification record |

### 📅 Holidays (`/api/holidays`)
| HTTP Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/holidays?year=2026&scope=ALL&category=ALL` | Authenticated | List all holidays with category & scope filters |
| `GET` | `/api/holidays/:id` | Authenticated | Get holiday details |
| `POST` | `/api/holidays/custom` | 🛡️ HR & Admin | Create company holiday or international observance |
| `POST` | `/api/holidays/sync` | 🛡️ HR & Admin | Trigger live external synchronization |
| `PUT` | `/api/holidays/:id` | 🛡️ HR & Admin | Update holiday details |
| `DELETE` | `/api/holidays/:id` | 👑 Super Admin | Delete holiday |

---

## 🧪 11. Automated Verification Suite

All test suites and production builds have been verified:

### 1. Role-Based Notification Test Suite
Tests real-time Employee ID validation, Admin & HR permissions, recipient targeting, employee read timestamp persistence, and 30s duplicate suppression:
```bash
cd backend
node src/scripts/testNotificationSystem.js
```
*Result: ✅ ALL NOTIFICATION SYSTEM TESTS PASSED SUCCESSFULLY!*

### 2. Holiday Calendar & Synchronization Suite
Tests statutory synchronization, duplicate avoidance, company holiday creation, and absence protection:
```bash
cd backend
node src/scripts/testHolidaySystem.js
```
*Result: ✅ ALL HOLIDAY SYSTEM TESTS PASSED SUCCESSFULLY!*

### 3. Dynamic RBAC 20-Scenario End-to-End Suite
Tests Super Admin access, HR permissions, Employee personal portal, custom role creation, individual user ALLOW/DENY overrides, permission inheritance, precedence resolution, immediate cache invalidation, API 401/403 enforcement, employee directory isolation, attendance punch hijacking prevention, payslip IDOR privacy, notification isolation, public registration privilege escalation prevention, role assignment security, and audit logging:
```bash
cd backend
node test_rbac.js
```
*Result: 🎉 ALL 43 SCENARIO ASSERTIONS PASSED (100%) WITH ZERO FAILURES!*

### 4. Frontend Production Build Check
```bash
cd frontend
npm run build
```
*Result: ✓ 2422 modules transformed. Built with 0 errors in 23.74s.*

---

## 📝 12. Change Log

| Scope | Modified / Added Files | Description |
| :--- | :--- | :--- |
| **Option 6 Theme System** | `authenticated-theme.css`, `AdminLayout.jsx`, `EmployeeLayout.jsx`, `Sidebar.jsx`, `Header.jsx`, `MobileBottomNav.jsx` | Implemented complete Option 6 Teal-Blue Corporate tokens (`#061B2C`, `#082B40`, `#00B8B0`, `#19D8E5`, `#24566B`, `.app-card`). Preserved Login and Registration pages strictly isolated under `.corporate-auth-root`. |
| **Header & Notification Icon** | `Header.jsx` | Updated top header to match reference image: sleek Theme Switcher icon (`Sun`/`Moon`), Notification Bell with unread counter badge and idle indicator dot, category preview icons, and Profile avatar with green online status dot. |
| **Employee Dashboard** | `employee/Dashboard.jsx` | Applied reference image design: live digital clock, `• On Duty` cyan status pill, 4 top metric cards, circular Quick Punch indicator, and Recent Attendance logs table. |
| **Digital Punch Terminal** | `employee/Attendance.jsx` | Implemented 3×4 numeric keypad, 4 PIN entry dots (`• • • •`), lock banner, right-hand stacked action cards, and attendance log table. |
| **Analytics & Reports** | `admin/Reports.jsx`, `admin/AIAnalytics.jsx` | Replicated reference image reports panel: curved spline area chart with gradient fill, donut summary with 90.9% center adherence metric, and working hours bar chart. |
| **Master Entities & Admin Pages** | `Attendance.jsx`, `Employees.jsx`, `Leaves.jsx`, `Holidays.jsx`, `Departments.jsx`, `Designations.jsx`, `Branches.jsx`, `Shifts.jsx`, `Payroll.jsx`, `AuditLogs.jsx`, `RolesPermissions.jsx`, `Settings.jsx`, `Profile.jsx` | Applied Option 6 cards, teal buttons, cyan accents, dark mode compatibility, and table spacing across all internal portals. |
| **Notification Engine** | `Notification.js`, `notification.controller.js`, `api.routes.js`, `admin.routes.js`, `employee.routes.js`, `Notifications.jsx` | Added role-based targeting fields, Employee ID verification endpoint, unread count badge query, server-derived sender identity, read timestamp persistence, and 30s duplicate protection. |
| **Holiday Engine** | `Holiday.js`, `holidayService.js`, `holiday.controller.js`, `updateSystemSchema.js`, `Holidays.jsx` | Added international holiday categories, jurisdiction scopes (`Global`, `Country`, `State`, `Company`), date classification (`FIXED`/`VARIABLE`), verification status, broadcast holiday announcement logic, and absence waiver protection for observances. |
| **Documentation** | `README.md` | Comprehensive update reflecting real architecture, verified endpoints, test execution, Option 6 theme tokens, and setup instructions. |

---

## 📄 13. License
This project is licensed under the **MIT License**.
