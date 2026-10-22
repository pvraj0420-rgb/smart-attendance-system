const jwt = require('jsonwebtoken');
const http = require('http');
const app = require('../app');
const { Notification, Employee, User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'smart_attendance_secret_jwt_key_2026';

async function testNotificationSystem() {
  console.log('🧪 Starting Role-Based Notification System Test Suite...\n');

  // Start test server on random port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  const requestHelper = async (endpoint, options = {}) => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers
      },
      method: options.method || 'GET',
      ...(options.body ? { body: JSON.stringify(options.body) } : {})
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, body: data };
  };

  try {
    // 1. Prepare JWT Tokens for Admin, HR, and Employee
    const adminUser = await User.findOne({ where: { email: 'admin@hrm.com' } });
    const hrUser = await User.findOne({ where: { email: 'hr@example.com' } });
    const empUser = await User.findOne({ where: { email: 'alex@hrm.com' } });

    if (!adminUser || !hrUser || !empUser) {
      throw new Error('Seed users not found! Make sure database is seeded.');
    }

    const adminToken = jwt.sign(
      { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    const hrToken = jwt.sign(
      { id: hrUser.id, name: hrUser.name, email: hrUser.email, role: 'hr_admin' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    const empToken = jwt.sign(
      { id: empUser.id, name: empUser.name, email: empUser.email, role: 'employee' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('--- TEST 1: Real-time Employee ID Validation ---');
    const validEmpRes = await requestHelper('/api/notifications/validate-employee/EMP-1002', { token: adminToken });
    console.log('Validation status for EMP-1002:', validEmpRes.status, validEmpRes.body.data?.full_name);
    if (validEmpRes.status !== 200 || !validEmpRes.body.data?.full_name) {
      throw new Error('Failed to validate existing employee EMP-1002');
    }

    const invalidEmpRes = await requestHelper('/api/notifications/validate-employee/NONEXISTENT-999', { token: adminToken });
    console.log('Validation status for NONEXISTENT-999:', invalidEmpRes.status, invalidEmpRes.body.message);
    if (invalidEmpRes.status !== 404) {
      throw new Error('Invalid employee code was not rejected with 404');
    }

    console.log('\n--- TEST 2: Admin sends to ALL_EMPLOYEES ---');
    const adminBroadcastRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Test All Employees Notice',
        message: 'Annual company townhall next week.',
        target_type: 'ALL_EMPLOYEES',
        category: 'ANNOUNCEMENT',
        priority: 'NORMAL'
      }
    });
    console.log('Admin broadcast status:', adminBroadcastRes.status, 'Sender:', adminBroadcastRes.body.data?.sender_role);
    if (adminBroadcastRes.status !== 201 || adminBroadcastRes.body.data?.sender_role !== 'ADMIN') {
      throw new Error('Admin broadcast failed or sender role not derived as ADMIN');
    }

    console.log('\n--- TEST 3: Admin sends to ALL_HR ---');
    const adminHRRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Test HR Meeting Notice',
        message: 'Quarterly review meeting for HR department.',
        target_type: 'ALL_HR',
        category: 'URGENT',
        priority: 'HIGH'
      }
    });
    console.log('Admin to HR status:', adminHRRes.status, 'Target:', adminHRRes.body.data?.target_type);
    if (adminHRRes.status !== 201 || adminHRRes.body.data?.target_type !== 'ALL_HR') {
      throw new Error('Admin sending to ALL_HR failed');
    }

    console.log('\n--- TEST 4: Admin targets specific Employee by Employee ID ---');
    const adminTargetRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Test Document Submission Required',
        message: 'Please upload your updated address proof.',
        target_type: 'SPECIFIC_EMPLOYEE',
        employee_code: 'EMP-1002',
        category: 'ATTENDANCE',
        priority: 'HIGH'
      }
    });
    console.log('Admin target status:', adminTargetRes.status, 'Recipient:', adminTargetRes.body.data?.recipient_name);
    if (adminTargetRes.status !== 201 || !adminTargetRes.body.data?.recipient_employee_code) {
      throw new Error('Admin targeting specific employee failed');
    }

    console.log('\n--- TEST 5: HR sends to ALL_EMPLOYEES ---');
    const hrBroadcastRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: hrToken,
      body: {
        title: 'HR Office Attendance Reminder',
        message: 'Please ensure punch-in before 09:15 AM.',
        target_type: 'ALL_EMPLOYEES',
        category: 'ATTENDANCE',
        priority: 'NORMAL'
      }
    });
    console.log('HR broadcast status:', hrBroadcastRes.status, 'Sender:', hrBroadcastRes.body.data?.sender_role);
    if (hrBroadcastRes.status !== 201 || hrBroadcastRes.body.data?.sender_role !== 'HR') {
      throw new Error('HR broadcast failed or sender role not derived as HR');
    }

    console.log('\n--- TEST 6: HR tries to send to ALL_HR (Forbidden) ---');
    const hrToHrRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: hrToken,
      body: {
        title: 'Unauthorized HR broadcast',
        message: 'This should fail',
        target_type: 'ALL_HR'
      }
    });
    console.log('HR to ALL_HR status (expected 403):', hrToHrRes.status, hrToHrRes.body.message);
    if (hrToHrRes.status !== 403) {
      throw new Error('HR was permitted to send to ALL_HR without Super Admin permission');
    }

    console.log('\n--- TEST 7: Employee tries to send notification (Forbidden) ---');
    const empSendRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: empToken,
      body: {
        title: 'Employee test message',
        message: 'Hello'
      }
    });
    console.log('Employee send status (expected 403):', empSendRes.status, empSendRes.body.message);
    if (empSendRes.status !== 403) {
      throw new Error('Employee was permitted to send broadcast notification');
    }

    console.log('\n--- TEST 8: Unread count & notification reading ---');
    const unreadCountRes = await requestHelper('/api/notifications/unread-count', { token: empToken });
    console.log('Unread notification count for Alex (empUser):', unreadCountRes.body.data?.unread_count);

    const myNotifsRes = await requestHelper('/api/notifications/my', { token: empToken });
    console.log(`Alex received ${myNotifsRes.body.data?.length} notifications`);
    if (!myNotifsRes.body.data || myNotifsRes.body.data.length === 0) {
      throw new Error('Employee did not receive targeted or broadcast notifications');
    }

    const testNotifId = adminTargetRes.body.data.id;
    const markReadRes = await requestHelper(`/api/notifications/${testNotifId}/read`, {
      method: 'PUT',
      token: empToken
    });
    console.log('Mark as read status:', markReadRes.status, 'is_read:', markReadRes.body.data?.is_read, 'read_at:', markReadRes.body.data?.read_at);
    if (!markReadRes.body.data?.is_read || !markReadRes.body.data?.read_at) {
      throw new Error('Notification read status or read_at timestamp was not persisted');
    }

    console.log('\n--- TEST 9: Duplicate Idempotency Prevention ---');
    const duplicateRes = await requestHelper('/api/notifications', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'Test Document Submission Required',
        message: 'Please upload your updated address proof.',
        target_type: 'SPECIFIC_EMPLOYEE',
        employee_code: 'EMP-1002'
      }
    });
    console.log('Duplicate submission status (expected 429):', duplicateRes.status, duplicateRes.body.message);
    if (duplicateRes.status !== 429) {
      throw new Error('Duplicate notification within 30s was not caught');
    }

    // Clean up test notifications
    await Notification.destroy({
      where: {
        id: [
          adminBroadcastRes.body.data.id,
          adminHRRes.body.data.id,
          adminTargetRes.body.data.id,
          hrBroadcastRes.body.data.id
        ]
      }
    });
    console.log('\nCleaned up all test notifications from MySQL.');

    console.log('\n✅ ALL NOTIFICATION SYSTEM TESTS PASSED SUCCESSFULLY!');
    server.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Notification test failed:', error);
    server.close();
    process.exit(1);
  }
}

testNotificationSystem();
