process.env.DB_DIALECT = 'sqlite';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'smart_attendance_secret_jwt_key_2026';

const http = require('http');
const app = require('./src/app');
const initDatabase = require('./src/config/initDatabase');

const PIPE_PATH = `\\\\.\\pipe\\hrm_test_${Date.now()}`;

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    console.log(`  ✅ [PASS] ${testName} ${details ? '(' + details + ')' : ''}`);
  } else {
    failed++;
    console.error(`  ❌ [FAIL] ${testName} ${details ? '(' + details + ')' : ''}`);
  }
}

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {}
        resolve({ status: res.statusCode, data: json, raw: data });
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function api(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return request({
    socketPath: PIPE_PATH,
    path,
    method,
    headers
  }, body);
}

async function runTestSuite() {
  console.log('========================================================================');
  console.log('🚀 COMPREHENSIVE END-TO-END FEATURE & ROUTE VERIFICATION SUITE');
  console.log('========================================================================\n');

  let server;
  try {
    await initDatabase();
    server = app.listen(PIPE_PATH);
    await new Promise(r => setTimeout(r, 200));
    console.log(`\nTest server listening on pipe: ${PIPE_PATH}\n`);

    // 1. HEALTH CHECK
    console.log('--- 1. SYSTEM HEALTH ---');
    const health = await api('GET', '/api/health');
    assert(health.status === 200 && health.data?.status === 'OK', 'Health check /api/health');

    // 2. AUTHENTICATION & LOGIN
    console.log('\n--- 2. AUTHENTICATION ---');
    const adminLogin = await api('POST', '/api/auth/login', { email: 'admin@hrm.com', password: 'password123' });
    assert(adminLogin.status === 200 && adminLogin.data?.data?.token, 'Super Admin Login', `status: ${adminLogin.status}`);
    const adminToken = adminLogin.data?.data?.token;

    const hrLogin = await api('POST', '/api/auth/login', { email: 'hr@example.com', password: 'password123' });
    assert(hrLogin.status === 200 && hrLogin.data?.data?.token, 'HR Admin Login', `status: ${hrLogin.status}`);
    const hrToken = hrLogin.data?.data?.token;

    const empLogin = await api('POST', '/api/auth/login', { email: 'emp@example.com', password: 'password123' });
    assert(empLogin.status === 200 && empLogin.data?.data?.token, 'Employee Login', `status: ${empLogin.status}`);
    const empToken = empLogin.data?.data?.token;

    const invalidLogin = await api('POST', '/api/auth/login', { email: 'wrong@example.com', password: 'badpassword' });
    assert(invalidLogin.status === 401, 'Invalid credentials rejected', `status: ${invalidLogin.status}`);

    const meAdmin = await api('GET', '/api/auth/me', null, adminToken);
    assert(meAdmin.status === 200 && Array.isArray(meAdmin.data?.data?.user?.permissions), 'GET /api/auth/me returns user & permissions array');

    // 3. ADMIN ENDPOINTS
    console.log('\n--- 3. ADMIN MANAGEMENT ROUTES ---');
    const dash = await api('GET', '/api/admin/dashboard', null, adminToken);
    assert(dash.status === 200, 'GET /api/admin/dashboard');

    const emps = await api('GET', '/api/admin/employees', null, adminToken);
    assert(emps.status === 200 && emps.data?.data?.length > 0, 'GET /api/admin/employees', `count: ${emps.data?.data?.length}`);

    const depts = await api('GET', '/api/admin/departments', null, adminToken);
    assert(depts.status === 200 && depts.data?.data?.length > 0, 'GET /api/admin/departments', `count: ${depts.data?.data?.length}`);

    const desigs = await api('GET', '/api/admin/designations', null, adminToken);
    assert(desigs.status === 200 && desigs.data?.data?.length > 0, 'GET /api/admin/designations', `count: ${desigs.data?.data?.length}`);

    const branches = await api('GET', '/api/admin/branches', null, adminToken);
    assert(branches.status === 200 && branches.data?.data?.length > 0, 'GET /api/admin/branches', `count: ${branches.data?.data?.length}`);

    const shifts = await api('GET', '/api/admin/shifts', null, adminToken);
    assert(shifts.status === 200 && shifts.data?.data?.length > 0, 'GET /api/admin/shifts', `count: ${shifts.data?.data?.length}`);

    const att = await api('GET', '/api/admin/attendance', null, adminToken);
    assert(att.status === 200, 'GET /api/admin/attendance');

    const attLogs = await api('GET', '/api/admin/attendance/logs', null, adminToken);
    assert(attLogs.status === 200, 'GET /api/admin/attendance/logs');

    const leaves = await api('GET', '/api/admin/leaves', null, adminToken);
    assert(leaves.status === 200, 'GET /api/admin/leaves');

    const leaveTypes = await api('GET', '/api/admin/leaves/types', null, adminToken);
    assert(leaveTypes.status === 200 && leaveTypes.data?.data?.length > 0, 'GET /api/admin/leaves/types', `count: ${leaveTypes.data?.data?.length}`);

    const holidays = await api('GET', '/api/admin/holidays', null, adminToken);
    assert(holidays.status === 200 && holidays.data?.data?.length > 0, 'GET /api/admin/holidays', `count: ${holidays.data?.data?.length}`);

    const payroll = await api('GET', '/api/admin/payroll', null, adminToken);
    assert(payroll.status === 200, 'GET /api/admin/payroll');

    const reportsAtt = await api('GET', '/api/admin/reports/attendance', null, adminToken);
    assert(reportsAtt.status === 200, 'GET /api/admin/reports/attendance');

    const reportsDaily = await api('GET', '/api/admin/reports/daily', null, adminToken);
    assert(reportsDaily.status === 200, 'GET /api/admin/reports/daily');

    const aiInsights = await api('GET', '/api/admin/ai/insights', null, adminToken);
    assert(aiInsights.status === 200, 'GET /api/admin/ai/insights');

    const settings = await api('GET', '/api/admin/settings', null, adminToken);
    assert(settings.status === 200 && settings.data?.data?.length > 0, 'GET /api/admin/settings', `count: ${settings.data?.data?.length}`);

    const rfid = await api('GET', '/api/admin/rfid', null, adminToken);
    assert(rfid.status === 200, 'GET /api/admin/rfid');

    const qrToken = await api('POST', '/api/admin/qr/generate', { branch_id: 1 }, adminToken);
    assert(qrToken.status === 201 && qrToken.data?.data?.qr_token, 'POST /api/admin/qr/generate');

    const announcements = await api('GET', '/api/admin/announcements', null, adminToken);
    assert(announcements.status === 200, 'GET /api/admin/announcements');

    const notifs = await api('GET', '/api/admin/notifications', null, adminToken);
    assert(notifs.status === 200, 'GET /api/admin/notifications');

    const auditLogs = await api('GET', '/api/admin/logs/audit', null, adminToken);
    assert(auditLogs.status === 200, 'GET /api/admin/logs/audit');

    const roles = await api('GET', '/api/admin/roles', null, adminToken);
    assert(roles.status === 200 && roles.data?.data?.length >= 3, 'GET /api/admin/roles', `count: ${roles.data?.data?.length}`);

    const perms = await api('GET', '/api/admin/permissions', null, adminToken);
    assert(perms.status === 200 && perms.data?.data?.all?.length > 0, 'GET /api/admin/permissions', `count: ${perms.data?.data?.all?.length}`);

    const users = await api('GET', '/api/admin/users', null, adminToken);
    assert(users.status === 200 && users.data?.data?.length >= 5, 'GET /api/admin/users', `count: ${users.data?.data?.length}`);

    // 4. EMPLOYEE ENDPOINTS
    console.log('\n--- 4. EMPLOYEE SELF-SERVICE ROUTES ---');
    const empDash = await api('GET', '/api/employee/dashboard', null, empToken);
    assert(empDash.status === 200, 'GET /api/employee/dashboard');

    const empDashStats = await api('GET', '/api/employee/dashboard/stats', null, empToken);
    assert(empDashStats.status === 200, 'GET /api/employee/dashboard/stats');

    const empAttToday = await api('GET', '/api/employee/attendance/today', null, empToken);
    assert(empAttToday.status === 200, 'GET /api/employee/attendance/today');

    const empAttHistory = await api('GET', '/api/employee/attendance/history', null, empToken);
    assert(empAttHistory.status === 200, 'GET /api/employee/attendance/history');

    const empAttMy = await api('GET', '/api/employee/attendance/my', null, empToken);
    assert(empAttMy.status === 200, 'GET /api/employee/attendance/my');

    const empLeaves = await api('GET', '/api/employee/leaves', null, empToken);
    assert(empLeaves.status === 200, 'GET /api/employee/leaves');

    const empLeavesMy = await api('GET', '/api/employee/leaves/my', null, empToken);
    assert(empLeavesMy.status === 200, 'GET /api/employee/leaves/my');

    const empLeavesBalances = await api('GET', '/api/employee/leaves/balances', null, empToken);
    assert(empLeavesBalances.status === 200, 'GET /api/employee/leaves/balances');

    const empHolidays = await api('GET', '/api/employee/holidays', null, empToken);
    assert(empHolidays.status === 200, 'GET /api/employee/holidays');

    const empPayroll = await api('GET', '/api/employee/payroll', null, empToken);
    assert(empPayroll.status === 200, 'GET /api/employee/payroll');

    const empNotifs = await api('GET', '/api/employee/notifications/my', null, empToken);
    assert(empNotifs.status === 200, 'GET /api/employee/notifications/my');

    const empNotifsUnread = await api('GET', '/api/employee/notifications/unread-count', null, empToken);
    assert(empNotifsUnread.status === 200, 'GET /api/employee/notifications/unread-count');

    // Test Employee Leave Application
    const leaveApply = await api('POST', '/api/employee/leaves/apply', {
      leave_type_id: 1,
      start_date: '2026-11-10',
      end_date: '2026-11-11',
      reason: 'Personal medical appointment'
    }, empToken);
    assert(leaveApply.status === 200 || leaveApply.status === 201, 'POST /api/employee/leaves/apply', `status: ${leaveApply.status}`);

    // Test Employee AI Chatbot
    const aiChat = await api('POST', '/api/employee/ai/chat', { message: 'What is my leave balance?' }, empToken);
    assert(aiChat.status === 200 && (aiChat.data?.reply || aiChat.data?.message || aiChat.data?.data), 'POST /api/employee/ai/chat');

    // 5. SECURITY & ACCESS CONTROL
    console.log('\n--- 5. RBAC & SECURITY RESTRICTIONS ---');
    const empUnauthorizedAdmin = await api('GET', '/api/admin/employees', null, empToken);
    assert(empUnauthorizedAdmin.status === 403, 'Employee blocked from /api/admin/employees (403)');

    const empUnauthorizedSettings = await api('GET', '/api/admin/settings', null, empToken);
    assert(empUnauthorizedSettings.status === 403, 'Employee blocked from /api/admin/settings (403)');

    const unauthReq = await api('GET', '/api/admin/employees', null, null);
    assert(unauthReq.status === 401, 'Unauthenticated request rejected with 401');

    console.log('\n========================================================================');
    console.log(`📊 FINAL TEST REPORT: ${passed} PASSED / ${failed} FAILED (${Math.round((passed / (passed + failed)) * 100)}%)`);
    console.log('========================================================================\n');

  } catch (err) {
    console.error('Fatal testing error:', err);
    failed++;
  } finally {
    if (server) {
      server.close();
    }
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTestSuite();
