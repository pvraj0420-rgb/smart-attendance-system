'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const now = new Date();

    // 1. Roles
    await queryInterface.bulkInsert('roles', [
      { id: 1, name: 'hr_admin', description: 'HR & Administrative Officer with full management access', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'employee', description: 'Standard Employee with attendance and self-service access', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 3, name: 'admin', description: 'System Super Administrator', status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 2. Permissions
    const {
      SYSTEM_PERMISSIONS,
      DEFAULT_HR_PERMISSIONS,
      DEFAULT_EMPLOYEE_PERMISSIONS
    } = require('../config/permissions');

    const permissionsData = SYSTEM_PERMISSIONS.map((p, idx) => ({
      id: idx + 1,
      name: p.name,
      module: p.module,
      description: p.description,
      created_at: now,
      updated_at: now
    }));
    await queryInterface.bulkInsert('permissions', permissionsData, {});

    // 3. Role Permissions
    const permMap = {};
    permissionsData.forEach(p => { permMap[p.name] = p.id; });

    const rolePermissionsData = [];
    let rpId = 1;

    // Admin (role_id 3) gets all permissions
    permissionsData.forEach(p => {
      rolePermissionsData.push({
        id: rpId++,
        role_id: 3,
        permission_id: p.id,
        created_at: now,
        updated_at: now
      });
    });

    // HR Admin (role_id 1) gets DEFAULT_HR_PERMISSIONS
    DEFAULT_HR_PERMISSIONS.forEach(pName => {
      if (permMap[pName]) {
        rolePermissionsData.push({
          id: rpId++,
          role_id: 1,
          permission_id: permMap[pName],
          created_at: now,
          updated_at: now
        });
      }
    });

    // Employee (role_id 2) gets DEFAULT_EMPLOYEE_PERMISSIONS
    DEFAULT_EMPLOYEE_PERMISSIONS.forEach(pName => {
      if (permMap[pName]) {
        rolePermissionsData.push({
          id: rpId++,
          role_id: 2,
          permission_id: permMap[pName],
          created_at: now,
          updated_at: now
        });
      }
    });

    await queryInterface.bulkInsert('role_permissions', rolePermissionsData, {});

    // 4. Departments
    await queryInterface.bulkInsert('departments', [
      { id: 1, name: 'Engineering', description: 'Software Engineering & Cloud Architecture', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'Human Resources', description: 'People Ops, Recruitment & Payroll', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 3, name: 'Product & Design', description: 'UI/UX Design, Strategy & Research', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 4, name: 'Sales & Marketing', description: 'Enterprise Sales and Growth Marketing', status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 5. Designations
    await queryInterface.bulkInsert('designations', [
      { id: 1, name: 'Lead Architect', department_id: 1, description: 'Technical & System Architecture Lead', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'Senior Fullstack Engineer', department_id: 1, description: 'Frontend & Backend Development', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 3, name: 'HR Operations Manager', department_id: 2, description: 'HR Administration & Employee Relations', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 4, name: 'Senior Product Designer', department_id: 3, description: 'Design Systems & UI/UX', status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 6. Branches
    await queryInterface.bulkInsert('branches', [
      { id: 1, name: 'Ahmedabad Headquarters', code: 'BR-AHM-01', address: 'SG Highway, Bodakdev', city: 'Ahmedabad', latitude: 23.0338, longitude: 72.5126, geofence_radius: 300, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'Mumbai Tech Park', code: 'BR-MUM-02', address: 'BKC, Bandra East', city: 'Mumbai', latitude: 19.0657, longitude: 72.8687, geofence_radius: 350, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 3, name: 'Bengaluru Innovation Center', code: 'BR-BLR-03', address: 'Outer Ring Road, Bellandur', city: 'Bengaluru', latitude: 12.9352, longitude: 77.6946, geofence_radius: 400, status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 7. Shifts
    await queryInterface.bulkInsert('shifts', [
      { id: 1, name: 'Standard Morning Shift', type: 'Morning', start_time: '09:00:00', end_time: '18:00:00', grace_minutes: 15, break_minutes: 60, half_day_time: '13:00:00', absent_cutoff_time: '10:30:00', overtime_start_time: '18:30:00', status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'Flexible Tech Shift', type: 'Flexible', start_time: '10:00:00', end_time: '19:00:00', grace_minutes: 30, break_minutes: 60, half_day_time: '14:00:00', absent_cutoff_time: '11:30:00', overtime_start_time: '19:30:00', status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 8. Employees
    await queryInterface.bulkInsert('employees', [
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
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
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
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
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
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
      }
    ], {});

    // 9. Users
    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        employee_id: 1,
        role_id: 1,
        name: 'Sarah Admin (HR Officer)',
        email: 'admin@hrm.com',
        password: hashedPassword,
        role: 'hr_admin',
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
      },
      {
        id: 2,
        employee_id: 2,
        role_id: 2,
        name: 'Alex Rivera (Staff)',
        email: 'alex@hrm.com',
        password: hashedPassword,
        role: 'employee',
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
      },
      {
        id: 3,
        employee_id: 3,
        role_id: 2,
        name: 'Priya Sharma (Staff)',
        email: 'priya@hrm.com',
        password: hashedPassword,
        role: 'employee',
        status: 'ACTIVE',
        created_at: now,
        updated_at: now
      }
    ], {});

    // 10. Leave Types
    await queryInterface.bulkInsert('leave_types', [
      { id: 1, name: 'Casual Leave (CL)', description: 'General personal or casual time off', default_days: 12, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 2, name: 'Sick Leave (SL)', description: 'Medical recovery & health absence', default_days: 10, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 3, name: 'Earned / Paid Leave (PL)', description: 'Annual privileged leave entitlement', default_days: 15, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 4, name: 'Maternity / Paternity Leave', description: 'Parental leave', default_days: 90, status: 'ACTIVE', created_at: now, updated_at: now },
      { id: 5, name: 'Compensatory Off', description: 'Comp-off against overtime work', default_days: 5, status: 'ACTIVE', created_at: now, updated_at: now }
    ], {});

    // 11. RFID Cards
    await queryInterface.bulkInsert('rfid_cards', [
      { id: 1, employee_id: 2, card_uid: 'RFID-98472-X', status: 'ACTIVE', assigned_at: now, created_at: now, updated_at: now },
      { id: 2, employee_id: 3, card_uid: 'RFID-11234-Y', status: 'ACTIVE', assigned_at: now, created_at: now, updated_at: now }
    ], {});

    // 12. Settings
    await queryInterface.bulkInsert('settings', [
      { id: 1, setting_key: 'company_name', setting_value: 'Smart HRM Enterprise', category: 'GENERAL', description: 'Company legal title', created_at: now, updated_at: now },
      { id: 2, setting_key: 'company_email', setting_value: 'hr@smartattendance.internal', category: 'GENERAL', description: 'Primary HR email', created_at: now, updated_at: now },
      { id: 3, setting_key: 'company_phone', setting_value: '+91 79 4000 1234', category: 'GENERAL', description: 'Corporate contact line', created_at: now, updated_at: now },
      { id: 4, setting_key: 'default_shift', setting_value: '1', category: 'ATTENDANCE', description: 'Default shift ID', created_at: now, updated_at: now },
      { id: 5, setting_key: 'grace_period', setting_value: '15', category: 'ATTENDANCE', description: 'Grace period in minutes before marking late', created_at: now, updated_at: now },
      { id: 6, setting_key: 'default_geofence_radius', setting_value: '300', category: 'ATTENDANCE', description: 'Default GPS geofence radius in meters', created_at: now, updated_at: now },
      { id: 7, setting_key: 'holiday_calendar', setting_value: 'IN', category: 'HOLIDAYS', description: 'Calendar holiday region code', created_at: now, updated_at: now },
      { id: 8, setting_key: 'holiday_region', setting_value: 'India (National & Gazetted)', category: 'HOLIDAYS', description: 'Active holiday calendar name', created_at: now, updated_at: now },
      { id: 9, setting_key: 'payroll_cutoff_day', setting_value: '28', category: 'PAYROLL', description: 'Day of the month to calculate payroll', created_at: now, updated_at: now }
    ], {});
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('settings', null, {});
    await queryInterface.bulkDelete('rfid_cards', null, {});
    await queryInterface.bulkDelete('leave_types', null, {});
    await queryInterface.bulkDelete('users', null, {});
    await queryInterface.bulkDelete('employees', null, {});
    await queryInterface.bulkDelete('shifts', null, {});
    await queryInterface.bulkDelete('branches', null, {});
    await queryInterface.bulkDelete('designations', null, {});
    await queryInterface.bulkDelete('departments', null, {});
    await queryInterface.bulkDelete('role_permissions', null, {});
    await queryInterface.bulkDelete('permissions', null, {});
    await queryInterface.bulkDelete('roles', null, {});
  }
};
