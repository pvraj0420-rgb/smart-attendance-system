# SMART EMPLOYEE ATTENDANCE SYSTEM

## Complete Final Technical Documentation & System Guide

**React.js + Vite | Node.js + Express.js | Sequelize ORM | MySQL & MySQL Workbench**

---

## 1. Project Overview

The **Smart Employee Attendance System** is an enterprise-grade full-stack web application designed for comprehensive employee attendance management, workforce administration, payroll processing, organizational governance, audit logging, and AI-powered predictive attendance analytics.

The system features four distinct, interconnected attendance modalities:
1. **Manual Check-In / Check-Out** (First-class direct one-click attendance on employee dashboards)
2. **Dynamic QR Code Attendance** (Branch-specific, encrypted, anti-spoofing time-bound tokens)
3. **GPS Geofencing Attendance** (Location verification with configurable branch perimeter radius)
4. **RFID Smart Card Attendance** (Physical badge ID simulation and hardware mapping)

> [!NOTE]
> In accordance with privacy and security requirements, this platform explicitly excludes invasive biometric methods (Face Recognition and Fingerprint scanning) in favor of cryptographically verified, location-aware, and role-governed digital methods.

---

## 2. Technology Stack

### Frontend Architecture
* **Framework**: React 18 + Vite
* **Routing**: React Router DOM v6 (Role-protected route guards)
* **Styling & UI**: Tailwind CSS v3.4 + Custom Glassmorphism Theme (Dark & Light mode support)
* **Icons**: Lucide React
* **Data Visualization & Charts**: Recharts
* **HTTP Client**: Axios with automated JWT Bearer Request Interceptors

### Backend Architecture
* **Runtime**: Node.js
* **Framework**: Express.js (REST API Architecture)
* **ORM & Data Layer**: Sequelize ORM + Sequelize CLI
* **Authentication & Security**: JSON Web Tokens (JWT), bcrypt password hashing, Helmet, CORS
* **Automation & Schedulers**: Node-Cron (Late detection, absent cut-off, overtime computation)
* **QR Generation**: QRCode engine with dynamic payload encryption
* **Logging & Audit**: Morgan + Custom DB Audit Logs & Login History

### Database Layer
* **Database Engine**: MySQL
* **Management Tool**: MySQL Workbench
* **Migration Strategy**: Sequelize Migrations & Seeders

---

## 3. System Architecture Diagram

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                     USERS                                        │
│               Super Admin  |  HR / Admin  |  Manager  |  Employee                │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                FRONTEND (PORT 3000)                              │
│                                  React.js + Vite                                 │
│                                                                                  │
│   👑 Admin Portal (SaaS Theme)                👤 Employee Self-Service Portal    │
│   ├── Live KPI Analytics Dashboard            ├── One-Click Check-In / Check-Out │
│   ├── Employee & Org Directory                ├── Attendance History & Trends    │
│   ├── Shifts, Branches & Geofences            ├── Leave Applications & Balances  │
│   ├── Real-Time Attendance Monitor            ├── Payslips & Compensation        │
│   ├── Leave & Holiday Management              ├── Holiday Calendar               │
│   ├── Automated Payroll Engine                ├── AI Natural Language Chatbot    │
│   ├── AI Predictive Insights                  └── Digital Profile & Credentials  │
│   └── Security & Audit Trail Logs                                                │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │
                               Axios REST API (JWT)
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                 BACKEND (PORT 5000)                              │
│                                 Node.js + Express.js                             │
│                                                                                  │
│   Routes ──► JWT Auth Middleware ──► Role Guard Middleware ──► Controller        │
│                                                                      │           │
│   Node-Cron Automated Schedulers                                     ▼           │
│   ├── 09:15 AM: Late Arrival Evaluation                        Service Layer     │
│   ├── 10:00 AM: Cut-Off Absence Mark                                 │           │
│   └── 06:00 PM: Overtime & Hours Calculator                          ▼           │
│                                                                Sequelize ORM     │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             DATABASE (PORT 3306)                                 │
│                           MySQL / MySQL Workbench                                │
│                                                                                  │
│   Tables: users, employees, attendance, attendance_logs, attendance_corrections, │
│           departments, designations, branches, shifts, leaves, leave_types,      │
│           holidays, payroll, notifications, settings, audit_logs, login_logs     │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. User Roles & Permission Matrix

| Module / Feature | Super Admin | HR / Admin | Manager | Employee |
| :--- | :---: | :---: | :---: | :---: |
| **Employee Self Check-In / Out** | ✅ | ✅ | ✅ | ✅ |
| **Personal Attendance History** | ✅ | ✅ | ✅ | ✅ |
| **Apply for Leaves & View Balances** | ✅ | ✅ | ✅ | ✅ |
| **Employee Directory (Full CRUD)** | ✅ | ✅ | View Team | Self Profile |
| **All Staff Attendance Overview** | ✅ | ✅ | Team Only | ❌ |
| **Manual Punch Override (Admin)** | ✅ | ✅ | ❌ | ❌ |
| **Generate Branch QR Tokens** | ✅ | ✅ | ❌ | ❌ |
| **Branch Geofences & Shifts CRUD** | ✅ | ✅ | ❌ | ❌ |
| **Approve / Reject Leave Requests** | ✅ | ✅ | Team Only | ❌ |
| **Generate & Finalize Payroll** | ✅ | ✅ | ❌ | ❌ |
| **AI Predictive Insights & Forecast** | ✅ | ✅ | Team Insights | Self Chat |
| **System Settings & Policy Config** | ✅ | ✅ | ❌ | ❌ |
| **Security, Login & Audit Logs** | ✅ | ✅ | ❌ | ❌ |

---

## 5. Attendance Architecture & Punch Methods

### 5.1. 🔘 Manual Check-In & Check-Out (First-Class Feature)
Employees can check in and check out directly from the Employee Dashboard or Attendance page with one click.

#### State Transition Logic:
```text
┌───────────────────────────────────────────────────────────────────────────────────┐
│ Before Check-In : [ 🟢 CHECK IN (Enabled) ]      [ ⚪ CHECK OUT (Disabled) ]      │
│ After Check-In  : [ ⚪ CHECK IN (Disabled) ]     [ 🔴 CHECK OUT (Enabled) ]       │
│ After Check-Out : [ ⚪ CHECK IN (Completed) ]    [ ⚪ CHECK OUT (Completed) ]     │
└───────────────────────────────────────────────────────────────────────────────────┘
```

* **Validation Rules**:
  1. Authenticates employee via JWT token.
  2. Rejects duplicate check-ins on the same day (`HTTP 400`).
  3. Rejects check-out without an existing check-in record (`HTTP 400`).
  4. Rejects duplicate check-outs (`HTTP 400`).
  5. Computes exact working hours and overtime dynamically upon checkout.
  6. Writes immutable audit entries to `attendance_logs` and `audit_logs`.

---

### 5.2. 📱 Dynamic QR Code Attendance
* **Admin / Kiosk Screen**: Generates dynamic QR tokens tied to the office branch with 5-minute cryptographic expirations.
* **Employee Scanner**: Scans QR code via web camera; backend verifies token authenticity and marks punch.

---

### 5.3. 📍 GPS Geofencing Attendance
* **Location Verification**: Retrieves device latitude and longitude via browser Geolocation API.
* **Haversine Distance Algorithm**: Calculates distance to assigned branch coordinates:
  $$\text{Distance} \le \text{Geofence Radius (e.g. 250m)} \implies \text{Punch Allowed}$$

---

### 5.4. 💳 RFID Smart Badge Attendance
* **Card Mapping**: Matches scanned hardware RFID UID to assigned employee records.
* **Simulation Modal**: Allows instant card scan simulation for testing and hardware badge readers.

---

## 6. Calculation Rules & Automated Schedulers

### 6.1. Late Arrival Detection
* **Shift Start**: `09:00:00`
* **Configurable Grace Period**: `15 minutes` (Threshold: `09:15:00`)
* **Logic**: Check-in after 09:15 AM automatically marks attendance status as **Late**.

### 6.2. Absent Cut-Off Rule
* **Cut-Off Threshold**: `10:00:00`
* **Logic**: Automated cron job marks all scheduled employees without a check-in record as **Absent**.

### 6.3. Working Hours & Overtime Engine
* **Standard Shift**: 8.00 Hours (e.g., 09:00 AM – 06:00 PM with 1.00 hr break)
* **Working Hours**:
  $$\text{Working Hours} = \text{Check-Out Time} - \text{Check-In Time} - \text{Break Duration}$$
* **Overtime Hours**:
  $$\text{Overtime} = \max(0, \text{Working Hours} - \text{Shift Standard Hours})$$

---

## 7. Automated Payroll Engine

Monthly payroll is dynamically computed based on real-time attendance logs:

$$\text{Net Salary} = \text{Basic Salary} + \text{Overtime Pay} + \text{Bonus} - (\text{Late Penalties} + \text{Leave Deductions} + \text{Tax})$$

* **Hourly Rate**: $\frac{\text{Basic Salary}}{\text{Working Days} \times 8\text{ hrs}}$
* **Overtime Compensation**: $\text{Overtime Hours} \times (\text{Hourly Rate} \times 1.5)$
* **Late Penalty**: Configurable deduction per late incident after grace allowance.
* **Payslip PDF**: Downloadable itemized slip per employee.

---

## 8. Database Schema & Entity Relationships

```
┌──────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    users     │◄──────┤    employees    │──────►│   departments   │
└──────────────┘       └────────┬────────┘       └─────────────────┘
                                │
       ┌────────────────────────┼────────────────────────┐
       ▼                        ▼                        ▼
┌──────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  attendance  │       │     leaves      │       │     payroll     │
└──────┬───────┘       └─────────────────┘       └─────────────────┘
       │
       ▼
┌──────────────┐
│attendance_logs│
└──────────────┘
```

### Key Tables & Columns:
1. **`users`**: `id`, `email`, `password`, `role` (`ADMIN_HR` / `EMPLOYEE`), `status`, `last_login`.
2. **`employees`**: `id`, `user_id`, `employee_code`, `first_name`, `last_name`, `email`, `phone`, `department_id`, `designation_id`, `branch_id`, `shift_id`, `salary`, `status`.
3. **`attendance`**: `id`, `employee_id`, `attendance_date`, `check_in`, `check_out`, `working_hours`, `overtime_hours`, `status` (`Present`, `Late`, `Absent`, `Half Day`), `attendance_method` (`manual`, `qr`, `gps`, `rfid`), `latitude`, `longitude`.
4. **`attendance_logs`**: `id`, `attendance_id`, `employee_id`, `action`, `attendance_method`, `device_information`, `createdAt`.
5. **`branches`**: `id`, `name`, `code`, `address`, `city`, `latitude`, `longitude`, `geofence_radius`.
6. **`shifts`**: `id`, `name`, `type`, `start_time`, `end_time`, `grace_minutes`, `absent_cutoff_time`, `half_day_time`.
7. **`leaves`**: `id`, `employee_id`, `leave_type_id`, `start_date`, `end_date`, `total_days`, `reason`, `status`, `rejection_reason`.
8. **`payroll`**: `id`, `employee_id`, `month`, `year`, `basic_salary`, `present_days`, `overtime_amount`, `bonus`, `late_penalty`, `net_salary`, `status`.
9. **`audit_logs`**: `id`, `user_id`, `user_name`, `action`, `module`, `description`, `ip_address`, `createdAt`.

---

## 9. Complete REST API Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/admin-login` | Authenticate Admin / HR user | No |
| `POST` | `/api/auth/employee-login` | Authenticate Employee user | No |
| `GET` | `/api/auth/me` | Fetch active user session & profile | Yes (JWT) |

### 👤 Employee Self-Service (`/api/employee`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/employee/dashboard` | Today's punch status, stats & metrics | Yes (Employee) |
| `POST` | `/api/employee/attendance/check-in` | Perform Check-In (Manual/QR/GPS/RFID) | Yes (Employee) |
| `POST` | `/api/employee/attendance/check-out`| Perform Check-Out & calculate hours | Yes (Employee) |
| `GET` | `/api/employee/attendance/history` | View personal attendance log history | Yes (Employee) |
| `GET` | `/api/employee/leaves` | View leave balance quotas & requests | Yes (Employee) |
| `POST` | `/api/employee/leaves/apply` | Submit new leave application | Yes (Employee) |
| `GET` | `/api/employee/payroll` | View monthly payslips & net breakdown | Yes (Employee) |
| `POST` | `/api/employee/ai/chat` | Natural language HR attendance chatbot | Yes (Employee) |

### 👑 Admin / HR Management (`/api/admin`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/admin/dashboard` | Organization-wide KPI statistics & charts| Yes (Admin) |
| `GET / POST` | `/api/admin/employees` | List all staff / Register new employee | Yes (Admin) |
| `PUT / DELETE`| `/api/admin/employees/:id` | Update profile / Deactivate staff account| Yes (Admin) |
| `GET` | `/api/admin/attendance` | Real-time attendance list with filters | Yes (Admin) |
| `POST` | `/api/admin/attendance/manual` | HR manual punch override / correction | Yes (Admin) |
| `GET` | `/api/admin/attendance/qr-token` | Generate dynamic branch QR token | Yes (Admin) |
| `GET / PUT` | `/api/admin/leaves` | View requests / Approve or reject leave | Yes (Admin) |
| `GET / POST` | `/api/admin/departments` | Manage organizational departments | Yes (Admin) |
| `GET / POST` | `/api/admin/branches` | Manage office campuses & GPS geofences | Yes (Admin) |
| `GET / POST` | `/api/admin/shifts` | Configure shifts, grace periods & rules | Yes (Admin) |
| `GET / POST` | `/api/admin/holidays` | Company & national holiday calendar | Yes (Admin) |
| `GET / POST` | `/api/admin/payroll` | View & batch generate monthly salaries | Yes (Admin) |
| `GET` | `/api/admin/reports/attendance`| Generate comprehensive export reports | Yes (Admin) |
| `GET` | `/api/admin/ai/insights` | AI absenteeism & overtime forecasting | Yes (Admin) |
| `GET / PUT` | `/api/admin/settings` | System-wide policies & timing settings | Yes (Admin) |
| `GET` | `/api/admin/logs/audit` | View immutable audit & compliance trails| Yes (Admin) |

---

## 10. Quick Start & Setup Guide

### 1. Prerequisites
* **Node.js**: v18+ installed
* **MySQL Database**: Running locally on port 3306 or via MySQL Workbench

### 2. Database Setup in MySQL Workbench
1. Open **MySQL Workbench**.
2. Connect to your MySQL server and create the database:
```sql
CREATE DATABASE IF NOT EXISTS smart_attendance;
```

### 3. Backend Setup
```bash
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5000` with API root at `http://localhost:5000/api`.*

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

---

## 11. Demo Accounts

| Role | Email | Password | Access Portal |
| :--- | :--- | :--- | :--- |
| **Admin / HR** | `hr@example.com` | `password` | Admin SaaS Dashboard |
| **Employee** | `emp@example.com` | `password` | Employee Self-Service Portal |

*(Quick-fill demo buttons are also integrated into the Login screen for instant testing)*

---

## 12. Verification & Testing

* **Automated Integration Test**:
```bash
cd backend
node test-e2e.js
```
* **Frontend Production Build Verification**:
```bash
cd frontend
npm run build
```
*(Builds static bundle to `dist/` with 0 errors).*
