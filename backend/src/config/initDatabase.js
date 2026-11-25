const bcrypt = require('bcryptjs');
const {
  sequelize,
  Role,
  Permission,
  RolePermission,
  UserPermission,
  User,
  Department,
  Designation,
  Branch,
  Shift,
  Employee,
  Attendance,
  AttendanceLog,
  AttendanceCorrection,
  LeaveType,
  Leave,
  Holiday,
  Payroll,
  Notification,
  Announcement,
  EmployeeDocument,
  RFIDCard,
  QRToken,
  Setting,
  AuditLog,
  LoginLog
} = require('../models');

const {
  SYSTEM_PERMISSIONS,
  DEFAULT_HR_PERMISSIONS,
  DEFAULT_EMPLOYEE_PERMISSIONS
} = require('./permissions');

const syncSystemPermissions = async () => {
  try {
    // 1. Ensure all system permissions exist
    for (const p of SYSTEM_PERMISSIONS) {
      const [perm, created] = await Permission.findOrCreate({
        where: { name: p.name },
        defaults: {
          name: p.name,
          module: p.module,
          description: p.description
        }
      });
      if (!created && (perm.module !== p.module || perm.description !== p.description)) {
        perm.module = p.module;
        perm.description = p.description;
        await perm.save();
      }
    }

    // 2. Fetch all permissions map
    const allPerms = await Permission.findAll();
    const permMap = {};
    allPerms.forEach(p => { permMap[p.name] = p.id; });

    // 3. Ensure Default Roles exist (1: hr_admin, 2: employee, 3: admin)
    const [hrRole] = await Role.findOrCreate({
      where: { name: 'hr_admin' },
      defaults: { id: 1, name: 'hr_admin', description: 'HR & Administrative Officer with management access', status: 'ACTIVE' }
    });
    const [empRole] = await Role.findOrCreate({
      where: { name: 'employee' },
      defaults: { id: 2, name: 'employee', description: 'Standard Employee with attendance and self-service access', status: 'ACTIVE' }
    });
    const [adminRole] = await Role.findOrCreate({
      where: { name: 'admin' },
      defaults: { id: 3, name: 'admin', description: 'System Super Administrator with full system control', status: 'ACTIVE' }
    });

    // 4. Populate default RolePermissions if none assigned yet
    // Admin gets all permissions
    const adminPermCount = await RolePermission.count({ where: { role_id: adminRole.id } });
    if (adminPermCount === 0) {
      const adminRolePerms = allPerms.map(p => ({
        role_id: adminRole.id,
        permission_id: p.id
      }));
      await RolePermission.bulkCreate(adminRolePerms);
    }

    // 4. Ensure default RolePermissions are populated idempotently
    // HR gets DEFAULT_HR_PERMISSIONS
    for (const pName of DEFAULT_HR_PERMISSIONS) {
      if (permMap[pName]) {
        await RolePermission.findOrCreate({
          where: { role_id: hrRole.id, permission_id: permMap[pName] },
          defaults: { role_id: hrRole.id, permission_id: permMap[pName] }
        });
      }
    }

    // Employee gets DEFAULT_EMPLOYEE_PERMISSIONS
    for (const pName of DEFAULT_EMPLOYEE_PERMISSIONS) {
      if (permMap[pName]) {
        await RolePermission.findOrCreate({
          where: { role_id: empRole.id, permission_id: permMap[pName] },
          defaults: { role_id: empRole.id, permission_id: permMap[pName] }
        });
      }
    }

    console.log('✅ Dynamic RBAC permissions registry and default role assignments synchronized.');
  } catch (error) {
    console.error('⚠️ Notice during permissions sync:', error.message);
  }
};

const ensureSchemaConsistency = async () => {
  try {
    const queryInterface = sequelize.getQueryInterface();

    // 1. Dedicated self-healing for employees.attendance_pin in MySQL
    try {
      const [empCols] = await sequelize.query("SHOW COLUMNS FROM `employees` LIKE 'attendance_pin';");
      if (!empCols || empCols.length === 0) {
        console.log('🔄 [Schema Self-Healing]: Adding missing `attendance_pin` column to `employees` table...');
        await sequelize.query("ALTER TABLE `employees` ADD COLUMN `attendance_pin` VARCHAR(10) DEFAULT '1234' AFTER `rfid_card_number`;");
        console.log('✅ [Schema Self-Healing]: `attendance_pin` column successfully added.');
      }

      // Ensure any existing rows have a default PIN assigned
      await sequelize.query("UPDATE `employees` SET `attendance_pin` = '1234' WHERE `attendance_pin` IS NULL OR `attendance_pin` = '';").catch(() => null);

      // Dedicated self-healing for employees.attendance_policy and remote_allowed
      const [policyCol] = await sequelize.query("SHOW COLUMNS FROM `employees` LIKE 'attendance_policy';").catch(() => [[]]);
      if (!policyCol || policyCol.length === 0) {
        console.log('🔄 [Schema Self-Healing]: Adding `attendance_policy` to `employees`...');
        await sequelize.query("ALTER TABLE `employees` ADD COLUMN `attendance_policy` VARCHAR(30) NOT NULL DEFAULT 'OFFICE';").catch(() => null);
      }
      const [remoteCol] = await sequelize.query("SHOW COLUMNS FROM `employees` LIKE 'remote_allowed';").catch(() => [[]]);
      if (!remoteCol || remoteCol.length === 0) {
        console.log('🔄 [Schema Self-Healing]: Adding `remote_allowed` to `employees`...');
        await sequelize.query("ALTER TABLE `employees` ADD COLUMN `remote_allowed` TINYINT(1) NOT NULL DEFAULT 0;").catch(() => null);
      }

      // Dedicated self-healing for attendance table GPS fields
      const [attAccCol] = await sequelize.query("SHOW COLUMNS FROM `attendance` LIKE 'accuracy';").catch(() => [[]]);
      if (!attAccCol || attAccCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance` ADD COLUMN `accuracy` DECIMAL(8, 2) NULL;").catch(() => null);
      }
      const [attDistCol] = await sequelize.query("SHOW COLUMNS FROM `attendance` LIKE 'distance_from_office';").catch(() => [[]]);
      if (!attDistCol || attDistCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance` ADD COLUMN `distance_from_office` INT NULL;").catch(() => null);
      }
      const [attPolCol] = await sequelize.query("SHOW COLUMNS FROM `attendance` LIKE 'policy_applied';").catch(() => [[]]);
      if (!attPolCol || attPolCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance` ADD COLUMN `policy_applied` VARCHAR(50) NULL;").catch(() => null);
      }
      const [attVerCol] = await sequelize.query("SHOW COLUMNS FROM `attendance` LIKE 'verification_status';").catch(() => [[]]);
      if (!attVerCol || attVerCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance` ADD COLUMN `verification_status` VARCHAR(30) DEFAULT 'VERIFIED';").catch(() => null);
      }

      // Dedicated self-healing for attendance_logs table GPS fields
      const [logAccCol] = await sequelize.query("SHOW COLUMNS FROM `attendance_logs` LIKE 'accuracy';").catch(() => [[]]);
      if (!logAccCol || logAccCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance_logs` ADD COLUMN `accuracy` DECIMAL(8, 2) NULL;").catch(() => null);
      }
      const [logDistCol] = await sequelize.query("SHOW COLUMNS FROM `attendance_logs` LIKE 'distance_from_office';").catch(() => [[]]);
      if (!logDistCol || logDistCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance_logs` ADD COLUMN `distance_from_office` INT NULL;").catch(() => null);
      }
      const [logPolCol] = await sequelize.query("SHOW COLUMNS FROM `attendance_logs` LIKE 'policy_applied';").catch(() => [[]]);
      if (!logPolCol || logPolCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance_logs` ADD COLUMN `policy_applied` VARCHAR(50) NULL;").catch(() => null);
      }
      const [logVerCol] = await sequelize.query("SHOW COLUMNS FROM `attendance_logs` LIKE 'verification_status';").catch(() => [[]]);
      if (!logVerCol || logVerCol.length === 0) {
        await sequelize.query("ALTER TABLE `attendance_logs` ADD COLUMN `verification_status` VARCHAR(30) DEFAULT 'VERIFIED';").catch(() => null);
      }
    } catch (colErr) {
      console.warn('⚠️ [Schema Self-Healing Notice - attendance_pin]:', colErr.message);
    }

    // 2. Generic auto-migration: check all Sequelize models against live DB tables
    const models = sequelize.models;
    for (const modelName of Object.keys(models)) {
      try {
        const model = models[modelName];
        if (!model || typeof model.getTableName !== 'function') continue;
        const tableName = model.getTableName();

        let tableDef;
        try {
          tableDef = await queryInterface.describeTable(tableName);
        } catch (describeErr) {
          continue; // table might not exist yet or describeTable failed
        }
        if (!tableDef) continue;

        const rawAttrs = model.rawAttributes;
        for (const attrKey of Object.keys(rawAttrs)) {
          const attr = rawAttrs[attrKey];
          const colName = attr.field || attrKey;
          if (!tableDef[colName]) {
            console.log(`🔄 [Schema Self-Healing]: Adding missing column \`${colName}\` to table \`${tableName}\`...`);
            try {
              await queryInterface.addColumn(tableName, colName, attr);
              console.log(`✅ [Schema Self-Healing]: Column \`${colName}\` added to \`${tableName}\`.`);
            } catch (addColErr) {
              // Try raw MySQL ALTER query if addColumn throws
              try {
                let sqlType = 'VARCHAR(255) NULL';
                if (attr.type?.key === 'STRING') sqlType = `VARCHAR(${attr.type.options?.length || 255}) DEFAULT '${attr.defaultValue !== undefined ? attr.defaultValue : ''}'`;
                else if (attr.type?.key === 'INTEGER') sqlType = `INT DEFAULT ${attr.defaultValue !== undefined ? attr.defaultValue : 'NULL'}`;
                else if (attr.type?.key === 'TEXT') sqlType = 'TEXT NULL';
                else if (attr.type?.key === 'DATE') sqlType = 'DATETIME NULL';
                else if (attr.type?.key === 'BOOLEAN') sqlType = 'TINYINT(1) DEFAULT 0';

                await sequelize.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${colName}\` ${sqlType};`);
                console.log(`✅ [Schema Self-Healing Fallback]: Column \`${colName}\` added to \`${tableName}\`.`);
              } catch (rawAlterErr) {}
            }
          }
        }
      } catch (modelLoopErr) {}
    }
  } catch (error) {
    console.error('⚠️ [Schema Consistency Check Notice]:', error.message);
  }
};

const initDatabase = async () => {
  try {
    // Authenticate & Sync models
    await sequelize.authenticate();
    console.log('✅ Sequelize Database connected successfully.');
    await sequelize.sync();
    console.log('✅ All Sequelize Models synced.');

    // Ensure all tables and columns are self-healed and consistent
    await ensureSchemaConsistency();

    // Always ensure permission registry & default role permissions are synchronized
    await syncSystemPermissions();

    // Ensure default Legal Pages (Terms, Privacy) & Support FAQs are seeded
    try {
      const { seedLegalPagesAndFaqs } = require('../seeds/legalAndSupportSeeder');
      await seedLegalPagesAndFaqs();
    } catch (seedErr) {
      console.warn('⚠️ [Legal & Support Seed Notice]:', seedErr.message);
    }

    // Synchronize high-water employee sequence counter safely without touching existing records
    try {
      const allEmps = await Employee.findAll({ attributes: ['employee_code', 'id'], raw: true });
      let maxNum = 1000;
      for (const e of allEmps) {
        if (e.employee_code) {
          const match = e.employee_code.match(/(\d+)/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (!isNaN(num) && num > maxNum) maxNum = num;
          }
        }
        if (e.id && e.id > maxNum) maxNum = Math.max(maxNum, e.id);
      }
      const [seqSetting, created] = await Setting.findOrCreate({
        where: { setting_key: 'next_employee_seq' },
        defaults: {
          setting_key: 'next_employee_seq',
          setting_value: String(maxNum),
          category: 'SYSTEM',
          description: 'High-water sequence counter for automatic employee code generation'
        }
      });
      if (!created && parseInt(seqSetting.setting_value, 10) < maxNum) {
        seqSetting.setting_value = String(maxNum);
        await seqSetting.save();
      }
      console.log(`✅ [Sequence Sync]: High-water employee sequence synchronized at ${maxNum}.`);
    } catch (seqErr) {
      console.warn('⚠️ [Sequence Sync Notice]:', seqErr.message);
    }

    // Check if initial users exist, if not seed initial records
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('🌱 Seeding initial database records for Smart HRM...');

      const hashedPassword = await bcrypt.hash('password123', 10);
      const now = new Date();

      // 1. Roles (ensured by syncSystemPermissions)
      const [hrAdminRole] = await Role.findOrCreate({ where: { name: 'hr_admin' }, defaults: { id: 1, name: 'hr_admin', description: 'HR & Administrative Officer with full management access', status: 'ACTIVE' } });
      const [employeeRole] = await Role.findOrCreate({ where: { name: 'employee' }, defaults: { id: 2, name: 'employee', description: 'Standard Employee with attendance and self-service access', status: 'ACTIVE' } });
      const [adminRole] = await Role.findOrCreate({ where: { name: 'admin' }, defaults: { id: 3, name: 'admin', description: 'System Super Administrator', status: 'ACTIVE' } });

      // 2. Departments
      const depts = await Department.bulkCreate([
        { id: 1, code: 'ENG', name: 'Engineering', description: 'Software Engineering & Cloud Architecture', status: 'ACTIVE' },
        { id: 2, code: 'HRD', name: 'Human Resources', description: 'People Ops, Recruitment & Payroll', status: 'ACTIVE' },
        { id: 3, code: 'PRD', name: 'Product & Design', description: 'UI/UX Design, Strategy & Research', status: 'ACTIVE' },
        { id: 4, code: 'SLS', name: 'Sales & Marketing', description: 'Enterprise Sales and Growth Marketing', status: 'ACTIVE' },
        { id: 5, code: 'FIN', name: 'Finance', description: 'Corporate Finance & Payroll', status: 'ACTIVE' }
      ]);

      // 3. Designations
      const desigs = await Designation.bulkCreate([
        { id: 1, name: 'Lead Architect', department_id: 1, description: 'Technical & System Architecture Lead', status: 'ACTIVE' },
        { id: 2, name: 'Senior Fullstack Engineer', department_id: 1, description: 'Frontend & Backend Development', status: 'ACTIVE' },
        { id: 3, name: 'HR Operations Manager', department_id: 2, description: 'HR Administration & Employee Relations', status: 'ACTIVE' },
        { id: 4, name: 'Senior Product Designer', department_id: 3, description: 'Design Systems & UI/UX', status: 'ACTIVE' },
        { id: 5, name: 'Sales Account Executive', department_id: 4, description: 'Enterprise Sales', status: 'ACTIVE' }
      ]);

      // 4. Branches (with exact GPS coordinates and geofencing radius)
      const branches = await Branch.bulkCreate([
        {
          id: 1,
          code: 'BR-AHM-01',
          name: 'Ahmedabad Headquarters',
          address: 'SG Highway, Bodakdev',
          city: 'Ahmedabad',
          latitude: 23.0338,
          longitude: 72.5126,
          geofence_radius: 300,
          status: 'ACTIVE'
        },
        {
          id: 2,
          code: 'BR-MUM-02',
          name: 'Mumbai Tech Park',
          address: 'BKC, Bandra East',
          city: 'Mumbai',
          latitude: 19.0657,
          longitude: 72.8687,
          geofence_radius: 350,
          status: 'ACTIVE'
        },
        {
          id: 3,
          code: 'BR-BLR-03',
          name: 'Bengaluru Innovation Center',
          address: 'Outer Ring Road, Bellandur',
          city: 'Bengaluru',
          latitude: 12.9352,
          longitude: 77.6946,
          geofence_radius: 400,
          status: 'ACTIVE'
        }
      ]);

      // 5. Shifts
      const shifts = await Shift.bulkCreate([
        {
          id: 1,
          name: 'Standard Morning Shift',
          type: 'Morning',
          start_time: '09:00:00',
          end_time: '18:00:00',
          grace_minutes: 15,
          break_minutes: 60,
          half_day_time: '13:00:00',
          absent_cutoff_time: '10:30:00',
          overtime_start_time: '18:30:00',
          status: 'ACTIVE'
        },
        {
          id: 2,
          name: 'Flexible Tech Shift',
          type: 'Flexible',
          start_time: '10:00:00',
          end_time: '19:00:00',
          grace_minutes: 30,
          break_minutes: 60,
          half_day_time: '14:00:00',
          absent_cutoff_time: '11:30:00',
          overtime_start_time: '19:30:00',
          status: 'ACTIVE'
        }
      ]);

      // 6. Employees
      const employees = await Employee.bulkCreate([
        {
          id: 1,
          employee_code: 'EMP-1001',
          first_name: 'Sarah',
          last_name: 'Admin',
          email: 'admin@hrm.com',
          phone: '+91 9876543210',
          address: '101 Corporate Suites, Ahmedabad',
          joining_date: '2023-01-01',
          department_id: 2,
          designation_id: 3,
          branch_id: 1,
          shift_id: 1,
          salary: 95000.00,
          rfid_card_number: 'RFID-1001-A',
          attendance_pin: '1234',
          status: 'ACTIVE'
        },
        {
          id: 2,
          employee_code: 'EMP-1002',
          first_name: 'Alex',
          last_name: 'Rivera',
          email: 'alex@hrm.com',
          phone: '+91 9876543211',
          address: '204 Green Valley, Ahmedabad',
          joining_date: '2023-03-15',
          department_id: 1,
          designation_id: 2,
          branch_id: 1,
          shift_id: 1,
          salary: 75000.00,
          rfid_card_number: 'RFID-98472-X',
          attendance_pin: '1234',
          status: 'ACTIVE'
        },
        {
          id: 3,
          employee_code: 'EMP-1003',
          first_name: 'Priya',
          last_name: 'Sharma',
          email: 'priya@hrm.com',
          phone: '+91 9876543212',
          address: '302 Sunset Blvd, Mumbai',
          joining_date: '2023-06-01',
          department_id: 3,
          designation_id: 4,
          branch_id: 2,
          shift_id: 1,
          salary: 70000.00,
          rfid_card_number: 'RFID-11234-Y',
          attendance_pin: '1234',
          status: 'ACTIVE'
        },
        {
          id: 4,
          employee_code: 'EMP-1004',
          first_name: 'John',
          last_name: 'Doe',
          email: 'hr@example.com',
          phone: '+1 555 019 2831',
          address: '42 Main St, Tech City',
          joining_date: '2021-01-10',
          department_id: 2,
          designation_id: 3,
          branch_id: 1,
          shift_id: 1,
          salary: 85000.00,
          rfid_card_number: 'RFID-1004-C',
          attendance_pin: '1234',
          status: 'ACTIVE'
        }
      ]);

      // 7. Users
      await User.bulkCreate([
        {
          id: 1,
          employee_id: 1,
          role_id: 3,
          name: 'Super Administrator',
          email: 'admin@hrm.com',
          password: hashedPassword,
          role: 'admin',
          status: 'ACTIVE'
        },
        {
          id: 2,
          employee_id: 2,
          role_id: 2,
          name: 'Alex Rivera',
          email: 'alex@hrm.com',
          password: hashedPassword,
          role: 'employee',
          status: 'ACTIVE'
        },
        {
          id: 3,
          employee_id: 3,
          role_id: 2,
          name: 'Priya Sharma',
          email: 'priya@hrm.com',
          password: hashedPassword,
          role: 'employee',
          status: 'ACTIVE'
        },
        {
          id: 4,
          employee_id: 4,
          role_id: 1,
          name: 'John Doe (HR Manager)',
          email: 'hr@example.com',
          password: hashedPassword,
          role: 'hr_admin',
          status: 'ACTIVE'
        }
      ]);

      // 8. Leave Types
      await LeaveType.bulkCreate([
        { id: 1, name: 'Casual Leave (CL)', description: 'General personal or casual time off', default_days: 12, status: 'ACTIVE' },
        { id: 2, name: 'Sick Leave (SL)', description: 'Medical recovery & health absence', default_days: 10, status: 'ACTIVE' },
        { id: 3, name: 'Earned / Paid Leave (PL)', description: 'Annual privileged leave entitlement', default_days: 15, status: 'ACTIVE' },
        { id: 4, name: 'Maternity / Paternity Leave', description: 'Parental leave', default_days: 90, status: 'ACTIVE' },
        { id: 5, name: 'Compensatory Off', description: 'Comp-off against overtime work', default_days: 5, status: 'ACTIVE' }
      ]);

      // 9. RFID Cards
      await RFIDCard.bulkCreate([
        { id: 1, employee_id: 1, card_uid: 'RFID-1001-A', status: 'ACTIVE', assigned_at: now },
        { id: 2, employee_id: 2, card_uid: 'RFID-98472-X', status: 'ACTIVE', assigned_at: now },
        { id: 3, employee_id: 3, card_uid: 'RFID-11234-Y', status: 'ACTIVE', assigned_at: now },
        { id: 4, employee_id: 4, card_uid: 'RFID-1004-C', status: 'ACTIVE', assigned_at: now }
      ]);

      // 9b. Seed Active QR Token for Office Check-In
      const qrExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await QRToken.create({
        id: 1,
        branch_id: 1,
        token: 'OFFICE-AHMEDABAD-LIVE-QR-2026',
        expires_at: qrExpiresAt,
        status: 'ACTIVE'
      });

      // 10. System Settings
      await Setting.bulkCreate([
        { id: 1, setting_key: 'company_name', setting_value: 'Smart HRM Enterprise', category: 'GENERAL', description: 'Company legal title' },
        { id: 2, setting_key: 'company_email', setting_value: 'hr@smartattendance.internal', category: 'GENERAL', description: 'Primary HR email' },
        { id: 3, setting_key: 'company_phone', setting_value: '+91 79 4000 1234', category: 'GENERAL', description: 'Corporate contact line' },
        { id: 4, setting_key: 'default_shift', setting_value: '1', category: 'ATTENDANCE', description: 'Default shift ID' },
        { id: 5, setting_key: 'grace_period', setting_value: '15', category: 'ATTENDANCE', description: 'Grace period in minutes before marking late' },
        { id: 6, setting_key: 'default_geofence_radius', setting_value: '300', category: 'ATTENDANCE', description: 'Default GPS geofence radius in meters' },
        { id: 7, setting_key: 'holiday_calendar', setting_value: 'IN', category: 'HOLIDAYS', description: 'Calendar holiday region code' },
        { id: 8, setting_key: 'holiday_region', setting_value: 'India (National & Gazetted)', category: 'HOLIDAYS', description: 'Active holiday calendar name' },
        { id: 9, setting_key: 'payroll_cutoff_day', setting_value: '28', category: 'PAYROLL', description: 'Day of the month to calculate payroll' }
      ]);

      // 11. Notifications
      await Notification.bulkCreate([
        { id: 1, user_id: 1, title: 'Welcome to Smart Attendance', message: 'The Smart Employee Attendance System is operational.', type: 'INFO', is_read: false },
        { id: 2, user_id: 2, title: 'Check-In Reminder', message: 'Remember to check-in using Manual, QR, or GPS Geofence today.', type: 'ATTENDANCE', is_read: false }
      ]);

      // 12. Sample Attendance
      const today = new Date().toISOString().split('T')[0];
      await Attendance.bulkCreate([
        {
          employee_id: 3,
          attendance_date: today,
          check_in: '09:05:00 AM',
          check_out: '06:10:00 PM',
          working_hours: '8h 05m',
          overtime_hours: 0.00,
          status: 'Present',
          attendance_method: 'gps'
        }
      ]);

      console.log('✅ Seeding completed with realistic records!');
    }

    // Pre-sync dynamic live calendar holidays for current and next year
    try {
      const holidayService = require('../services/holidayService');
      const currentYear = new Date().getFullYear();
      await holidayService.synchronizeCalendarHolidays(currentYear);
      await holidayService.synchronizeCalendarHolidays(currentYear + 1);
      console.log(`✅ Live Calendar Holidays synced for ${currentYear} and ${currentYear + 1}`);
    } catch (e) {
      console.warn('⚠️ Holiday sync notice:', e.message);
    }
  } catch (error) {
    console.error('❌ Error initializing Sequelize database:', error);
  }
};

module.exports = initDatabase;
