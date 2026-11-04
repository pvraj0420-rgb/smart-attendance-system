process.env.DB_DIALECT = process.env.DB_DIALECT || 'mysql';
const http = require('http');
const { User, Role, Permission, RolePermission, UserPermission, Employee, Payroll, AuditLog } = require('./src/models');
const permissionService = require('./src/services/permissionService');

const PORT = 8000;
const HOST = 'localhost';
let internalServer = null;

async function makeRequest(options, postData = null) {
  if (process.env.TEST_PIPE) {
    options.socketPath = process.env.TEST_PIPE;
    delete options.hostname;
    delete options.port;
  }
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data, body: null });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function login(email, password) {
  const res = await makeRequest({
    hostname: HOST,
    port: PORT,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email, password });
  return {
    status: res.status,
    token: res.body?.data?.token,
    user: res.body?.data?.user,
    body: res.body
  };
}

async function get(path, token) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return makeRequest({
    hostname: HOST,
    port: PORT,
    path,
    method: 'GET',
    headers
  });
}

async function post(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return makeRequest({
    hostname: HOST,
    port: PORT,
    path,
    method: 'POST',
    headers
  }, body);
}

async function put(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return makeRequest({
    hostname: HOST,
    port: PORT,
    path,
    method: 'PUT',
    headers
  }, body);
}

async function del(path, token) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return makeRequest({
    hostname: HOST,
    port: PORT,
    path,
    method: 'DELETE',
    headers
  });
}

let passedTests = 0;
let totalTests = 0;

function assertTest(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${testName} ${details ? '(' + details + ')' : ''}`);
  } else {
    console.error(`  ❌ [FAIL] ${testName} ${details ? '(' + details + ')' : ''}`);
  }
}

async function runCompleteRBACSuite() {
  console.log('======================================================================');
  console.log('   PRODUCTION DYNAMIC RBAC VERIFICATION SUITE - 20 CORE SCENARIOS     ');
  console.log('======================================================================');

  try {
    if (!process.env.TEST_PIPE && !process.env.REMOTE_SERVER) {
      const pipe = '\\\\.\\pipe\\hrm_rbac_' + Date.now();
      process.env.TEST_PIPE = pipe;
      const app = require('./src/app');
      internalServer = app.listen(pipe);
      await new Promise(r => setTimeout(r, 200));
    }

    // -------------------------------------------------------------------------
    // SCENARIO 1: Admin Full Authorized Access
    // -------------------------------------------------------------------------
    console.log('\n👑 SCENARIO 1: Admin Full Authorized Access');
    const adminAuth = await login('admin@hrm.com', 'password123');
    assertTest(adminAuth.status === 200 && adminAuth.token, 'Super Admin login succeeds');
    const adminToken = adminAuth.token;

    const adminEmp = await get('/api/admin/employees', adminToken);
    assertTest(adminEmp.status === 200, 'Admin can access /api/admin/employees', `Status ${adminEmp.status}`);

    const adminSettings = await get('/api/admin/settings', adminToken);
    assertTest(adminSettings.status === 200, 'Admin can access /api/admin/settings', `Status ${adminSettings.status}`);

    const adminRoles = await get('/api/admin/roles', adminToken);
    assertTest(adminRoles.status === 200, 'Admin can access /api/admin/roles', `Status ${adminRoles.status}`);

    const adminUsers = await get('/api/admin/users', adminToken);
    assertTest(adminUsers.status === 200, 'Admin can access /api/admin/users', `Status ${adminUsers.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 2: HR Role Permissions
    // -------------------------------------------------------------------------
    console.log('\n🛡️ SCENARIO 2: HR Role Permissions');
    const hrAuth = await login('hr@example.com', 'password123');
    assertTest(hrAuth.status === 200 && hrAuth.token, 'HR login succeeds');
    const hrToken = hrAuth.token;

    const hrEmp = await get('/api/admin/employees', hrToken);
    assertTest(hrEmp.status === 200, 'HR can access /api/admin/employees (employee.view granted)', `Status ${hrEmp.status}`);

    const hrSettings = await get('/api/admin/settings', hrToken);
    assertTest(hrSettings.status === 403, 'HR is blocked from /api/admin/settings (settings.manage denied)', `Status ${hrSettings.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 3: Employee Personal Access
    // -------------------------------------------------------------------------
    console.log('\n👤 SCENARIO 3: Employee Personal Access');
    const empAuth = await login('alex@hrm.com', 'password123');
    assertTest(empAuth.status === 200 && empAuth.token, 'Employee login succeeds');
    const empToken = empAuth.token;

    const empDash = await get('/api/employee/dashboard', empToken);
    assertTest(empDash.status === 200, 'Employee can access /api/employee/dashboard', `Status ${empDash.status}`);

    const empAdminAccess = await get('/api/admin/employees', empToken);
    assertTest(empAdminAccess.status === 403, 'Employee is blocked from /api/admin/employees', `Status ${empAdminAccess.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 4: Custom Role Access
    // -------------------------------------------------------------------------
    console.log('\n🏷️ SCENARIO 4: Custom Role Access (e.g. Payroll Officer)');
    // Admin creates custom role
    const customRoleName = `payroll_officer_${Date.now()}`;
    const createRoleRes = await post('/api/admin/roles', {
      name: customRoleName,
      description: 'Custom payroll operations specialist',
      permissions: ['payroll.view', 'payroll.generate', 'dashboard.view']
    }, adminToken);
    assertTest(createRoleRes.status === 201, `Admin created custom role "${customRoleName}"`, `Status ${createRoleRes.status}`);
    const customRoleId = createRoleRes.body?.data?.id;

    // Create a user assigned to this custom role
    const customUserEmail = `custom_user_${Date.now()}@test.com`;
    const [customUser] = await User.findOrCreate({
      where: { email: customUserEmail },
      defaults: {
        name: 'Payroll Specialist',
        email: customUserEmail,
        password: adminAuth.user.password || '$2b$10$wN1bVp8uXb7oKzZf9J5Rqe7l2H5k8Cg9J1b2C3d4E5f6G7h8I9J0K',
        role_id: customRoleId,
        status: 'ACTIVE'
      }
    });
    // Assign custom role via Admin API
    const assignRoleRes = await put(`/api/admin/users/${customUser.id}/role`, { role_id: customRoleId }, adminToken);
    assertTest(assignRoleRes.status === 200, 'Assigned custom role to user', `Status ${assignRoleRes.status}`);

    // Verify custom user permissions
    const customUserPerms = await permissionService.getEffectivePermissions(customUser.id);
    assertTest(
      customUserPerms.includes('payroll.view') && !customUserPerms.includes('employee.view'),
      'Custom role has payroll.view and lacks employee.view'
    );

    // -------------------------------------------------------------------------
    // SCENARIO 5: Individual User ALLOW Override
    // -------------------------------------------------------------------------
    console.log('\n⚡ SCENARIO 5: Individual User ALLOW Override');
    const targetUserId = empAuth.user.id; // Employee without employee.view
    // Grant ALLOW override on employee.view
    const allowOverrideRes = await put(`/api/admin/users/${targetUserId}/permissions`, {
      overrides: [{ permission: 'employee.view', effect: 'ALLOW' }]
    }, adminToken);
    assertTest(allowOverrideRes.status === 200, 'Admin granted individual ALLOW override on employee.view');

    const empPermsAfterAllow = await permissionService.getEffectivePermissions(targetUserId);
    assertTest(empPermsAfterAllow.includes('employee.view'), 'Effective permissions now include employee.view');

    const empAllowedAccess = await get('/api/admin/employees', empToken);
    assertTest(empAllowedAccess.status === 200, 'Employee with ALLOW override can now access /api/admin/employees', `Status ${empAllowedAccess.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 6: Individual User DENY Override
    // -------------------------------------------------------------------------
    console.log('\n🚫 SCENARIO 6: Individual User DENY Override');
    const hrUserId = hrAuth.user.id; // HR user who normally has employee.view
    // Apply DENY override on employee.view
    const denyOverrideRes = await put(`/api/admin/users/${hrUserId}/permissions`, {
      overrides: [{ permission: 'employee.view', effect: 'DENY' }]
    }, adminToken);
    assertTest(denyOverrideRes.status === 200, 'Admin granted individual DENY override on employee.view for HR user');

    const hrPermsAfterDeny = await permissionService.getEffectivePermissions(hrUserId);
    assertTest(!hrPermsAfterDeny.includes('employee.view'), 'Effective permissions no longer contain employee.view');

    const hrDeniedAccess = await get('/api/admin/employees', hrToken);
    assertTest(hrDeniedAccess.status === 403, 'HR user with DENY override is now forbidden from /api/admin/employees', `Status ${hrDeniedAccess.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 7: Permission Inheritance
    // -------------------------------------------------------------------------
    console.log('\n🧬 SCENARIO 7: Permission Inheritance');
    // HR user has DENY on employee.view, but un-overridden attendance.view should still be inherited
    assertTest(hrPermsAfterDeny.includes('attendance.view'), 'HR user still inherits un-overridden attendance.view');
    const hrAttendanceAccess = await get('/api/admin/attendance', hrToken);
    assertTest(hrAttendanceAccess.status === 200, 'HR user can access /api/admin/attendance via inherited permission', `Status ${hrAttendanceAccess.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 8: Individual Override Precedence (Rahul Shah & Amit Scenario from Part 9)
    // -------------------------------------------------------------------------
    console.log('\n👥 SCENARIO 8: Individual Override Precedence (Rahul Shah vs. Amit)');
    // Create Rahul Shah (HR) and Amit (HR)
    const [rahul] = await User.findOrCreate({
      where: { email: 'rahul.shah@example.com' },
      defaults: {
        name: 'Rahul Shah',
        email: 'rahul.shah@example.com',
        password: '$2b$10$wN1bVp8uXb7oKzZf9J5Rqe7l2H5k8Cg9J1b2C3d4E5f6G7h8I9J0K',
        role_id: 1, // hr_admin
        status: 'ACTIVE'
      }
    });
    const [amit] = await User.findOrCreate({
      where: { email: 'amit.patel@example.com' },
      defaults: {
        name: 'Amit Patel',
        email: 'amit.patel@example.com',
        password: '$2b$10$wN1bVp8uXb7oKzZf9J5Rqe7l2H5k8Cg9J1b2C3d4E5f6G7h8I9J0K',
        role_id: 1, // hr_admin
        status: 'ACTIVE'
      }
    });

    // Configure Rahul: attendance.edit -> ALLOW, payroll.view -> DENY
    await put(`/api/admin/users/${rahul.id}/permissions`, {
      overrides: [
        { permission: 'attendance.edit', effect: 'ALLOW' },
        { permission: 'payroll.view', effect: 'DENY' }
      ]
    }, adminToken);

    const rahulPerms = await permissionService.getEffectivePermissions(rahul.id);
    const amitPerms = await permissionService.getEffectivePermissions(amit.id);

    assertTest(rahulPerms.includes('attendance.edit'), 'Rahul has attendance.edit ALLOW');
    assertTest(!rahulPerms.includes('payroll.view'), 'Rahul has payroll.view DENY');
    assertTest(!amitPerms.includes('attendance.edit'), 'Amit does NOT have attendance.edit (inherits standard HR without edit)');
    assertTest(amitPerms.includes('attendance.view'), 'Amit inherits attendance.view intact');

    // -------------------------------------------------------------------------
    // SCENARIO 9: Permission Revocation / Restoration
    // -------------------------------------------------------------------------
    console.log('\n🔄 SCENARIO 9: Permission Revocation / Restoration');
    // Restore HR user's employee.view override back to INHERIT
    await put(`/api/admin/users/${hrUserId}/permissions`, {
      overrides: [{ permission: 'employee.view', effect: 'INHERIT' }]
    }, adminToken);

    permissionService.invalidateCache(hrUserId);
    const hrPermsRestored = await permissionService.getEffectivePermissions(hrUserId);
    assertTest(hrPermsRestored.includes('employee.view'), 'HR permissions restored to role inheritance (employee.view is back)');

    const hrRestoredAccess = await get('/api/admin/employees', hrToken);
    assertTest(hrRestoredAccess.status === 200, 'HR can access /api/admin/employees again after revocation', `Status ${hrRestoredAccess.status}`);

    // Also clean up employee's ALLOW override back to INHERIT
    await put(`/api/admin/users/${targetUserId}/permissions`, {
      overrides: [{ permission: 'employee.view', effect: 'INHERIT' }]
    }, adminToken);

    // -------------------------------------------------------------------------
    // SCENARIO 10: Direct URL & API Access Restrictions
    // -------------------------------------------------------------------------
    console.log('\n🔒 SCENARIO 10: Direct URL & API Access Restrictions');
    const noAuthRes = await get('/api/admin/employees', null);
    assertTest(noAuthRes.status === 401, 'Unauthenticated request returns HTTP 401', `Status ${noAuthRes.status}`);

    const forbiddenRes = await get('/api/admin/roles', empToken);
    assertTest(forbiddenRes.status === 403, 'Unauthorized endpoint returns HTTP 403', `Status ${forbiddenRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 11: Employee Data Isolation
    // -------------------------------------------------------------------------
    console.log('\n🛡️ SCENARIO 11: Employee Data Isolation');
    const empDirRes = await get('/api/employees', empToken);
    assertTest(empDirRes.status === 403, 'Employee blocked from fetching full company directory (/api/employees)', `Status ${empDirRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 12: Attendance Punch Hijacking Prevention
    // -------------------------------------------------------------------------
    console.log('\n🚨 SCENARIO 12: Attendance Punch Hijacking Prevention');
    // Employee tries to check-in for employee_id = 1 (not their own)
    const hijackRes = await post('/api/attendance/check-in', {
      employee_id: 1, // Super Admin's employee_id
      attendance_method: 'manual'
    }, empToken);
    assertTest(hijackRes.status === 403, 'Punch hijacking blocked with HTTP 403', `Status ${hijackRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 13: Payroll Privacy / IDOR Prevention
    // -------------------------------------------------------------------------
    console.log('\n💰 SCENARIO 13: Payroll Privacy / IDOR Prevention');
    // Attempt to access payslip of another employee
    // Ensure at least one payroll record exists
    let payrollRecord = await Payroll.findOne();
    if (!payrollRecord) {
      payrollRecord = await Payroll.create({
        employee_id: 1,
        month: 'January',
        year: 2026,
        basic_salary: 80000,
        net_salary: 80000,
        status: 'Generated'
      });
    }
    const payslipRes = await get(`/api/admin/payroll/${payrollRecord.id}/payslip`, empToken);
    assertTest(payslipRes.status === 403, 'Employee blocked from viewing other employee payslip (IDOR prevented)', `Status ${payslipRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 14: Notification Privacy
    // -------------------------------------------------------------------------
    console.log('\n🔔 SCENARIO 14: Notification Privacy');
    const empNotifsRes = await get('/api/employee/notifications/my', empToken);
    assertTest(empNotifsRes.status === 200, 'Employee can retrieve own notifications', `Status ${empNotifsRes.status}`);

    // Employee cannot access admin notification management API
    const adminNotifsRes = await get('/api/notifications', empToken);
    assertTest(adminNotifsRes.status === 403, 'Employee blocked from admin notification management console', `Status ${adminNotifsRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 15: Registration Privilege Escalation Prevention
    // -------------------------------------------------------------------------
    console.log('\n🛡️ SCENARIO 15: Registration Privilege Escalation Prevention');
    const maliciousEmail = `hacker_${Date.now()}@exploit.com`;
    const regRes = await post('/api/auth/register', {
      first_name: 'Privilege',
      last_name: 'Escalation',
      email: maliciousEmail,
      password: 'password123',
      role: 'admin' // Attempting to self-grant admin!
    }, null);

    assertTest(regRes.status === 201 || regRes.status === 200, 'Registration succeeded');
    const createdUser = await User.findOne({ where: { email: maliciousEmail } });
    assertTest(createdUser && createdUser.role_id === 2, 'Registered user strictly assigned role_id: 2 (employee)', `Role ID: ${createdUser?.role_id}`);

    // -------------------------------------------------------------------------
    // SCENARIO 16: Role Assignment Security
    // -------------------------------------------------------------------------
    console.log('\n👮 SCENARIO 16: Role Assignment Security');
    const unauthorizedRoleChange = await put(`/api/admin/users/${targetUserId}/role`, {
      role_id: 3 // Employee tries to promote themselves to Super Admin
    }, empToken);
    assertTest(unauthorizedRoleChange.status === 403, 'Non-admin blocked from changing user roles', `Status ${unauthorizedRoleChange.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 17: Super Admin Protection
    // -------------------------------------------------------------------------
    console.log('\n🛡️ SCENARIO 17: Super Admin Protection');
    const deleteSuperAdminRes = await del('/api/admin/roles/3', adminToken);
    assertTest(deleteSuperAdminRes.status === 400, 'Deleting Super Admin role rejected with HTTP 400', `Status ${deleteSuperAdminRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 18: Existing Login & /api/auth/me Response Structure
    // -------------------------------------------------------------------------
    console.log('\n🔑 SCENARIO 18: Login & /api/auth/me Permission Integrity');
    const meRes = await get('/api/auth/me', adminToken);
    assertTest(meRes.status === 200, 'GET /api/auth/me succeeded');
    assertTest(
      Array.isArray(meRes.body?.data?.user?.permissions) && meRes.body.data.user.permissions.length > 0,
      'Effective permissions returned on /api/auth/me',
      `Count: ${meRes.body?.data?.user?.permissions?.length}`
    );

    // -------------------------------------------------------------------------
    // SCENARIO 19: Attendance & Leave Self-Service Operations
    // -------------------------------------------------------------------------
    console.log('\n⏱️ SCENARIO 19: Attendance & Leave Operations');
    const ownAttendanceRes = await get('/api/employee/attendance/my', empToken);
    assertTest(ownAttendanceRes.status === 200, 'Employee can query own attendance history', `Status ${ownAttendanceRes.status}`);

    const ownLeavesRes = await get('/api/employee/leaves/my', empToken);
    assertTest(ownLeavesRes.status === 200, 'Employee can query own leaves history', `Status ${ownLeavesRes.status}`);

    const hrLeavesRes = await get('/api/admin/leaves', hrToken);
    assertTest(hrLeavesRes.status === 200, 'HR can query all organization leaves', `Status ${hrLeavesRes.status}`);

    // -------------------------------------------------------------------------
    // SCENARIO 20: Audit Log Verification
    // -------------------------------------------------------------------------
    console.log('\n📜 SCENARIO 20: Audit Log Verification');
    const logs = await AuditLog.findAll({
      limit: 10,
      order: [['id', 'DESC']]
    });
    const logActions = logs.map(l => l.action);
    const hasAuditRecords = logActions.some(a => ['CREATE_ROLE', 'UPDATE_USER_PERMISSIONS', 'ASSIGN_USER_ROLE'].includes(a));
    assertTest(hasAuditRecords, 'AuditLog entries successfully recorded for administrative RBAC operations', `Recent actions: ${logActions.slice(0, 3).join(', ')}`);

    // Clean up temporary test artifacts to keep DB clean with only canonical users
    if (customUser) {
      await UserPermission.destroy({ where: { user_id: customUser.id } }).catch(() => {});
      await customUser.destroy().catch(() => {});
    }
    if (customRoleId) {
      await del(`/api/admin/roles/${customRoleId}`, adminToken);
    }
    await User.destroy({ where: { email: [maliciousEmail, 'rahul.shah@example.com', 'amit.patel@example.com'] } }).catch(() => {});
    await Employee.destroy({ where: { email: [maliciousEmail, 'rahul.shah@example.com', 'amit.patel@example.com'] } }).catch(() => {});

    console.log('\n======================================================================');
    console.log(`🎉 TEST SUMMARY: ${passedTests} / ${totalTests} SCENARIOS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('======================================================================\n');

    if (internalServer) internalServer.close();
    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (err) {
    if (internalServer) internalServer.close();
    console.error('❌ Test suite fatal error:', err);
    process.exit(1);
  }
}

runCompleteRBACSuite();


