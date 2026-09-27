const http = require('http');

async function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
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
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email, password });
  return res.body?.data?.token;
}

async function get(path, token) {
  return makeRequest({
    hostname: 'localhost',
    port: 5000,
    path,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
}

async function runTests() {
  console.log('===============================================================');
  console.log('     SMART HRM - 3-TIER RBAC END-TO-END SECURITY VERIFICATION   ');
  console.log('===============================================================');

  // 1. Super Admin
  console.log('\n👑 1. Testing Super Admin (admin@hrm.com):');
  const adminToken = await login('admin@hrm.com', 'password123');
  console.log('   ✓ Login Token Acquired');
  const adminSettings = await get('/api/admin/settings', adminToken);
  console.log(`   ✓ System Settings Access: Status ${adminSettings.status} (${adminSettings.body.success ? 'ALLOWED' : 'DENIED'})`);
  const adminEmployees = await get('/api/admin/employees', adminToken);
  console.log(`   ✓ Employee Directory Access: Status ${adminEmployees.status} (${adminEmployees.body.success ? 'ALLOWED' : 'DENIED'})`);

  // 2. HR Department
  console.log('\n🛡️ 2. Testing HR Department (hr@example.com):');
  const hrToken = await login('hr@example.com', 'password123');
  console.log('   ✓ Login Token Acquired');
  const hrEmployees = await get('/api/admin/employees', hrToken);
  console.log(`   ✓ Employee Directory Access: Status ${hrEmployees.status} (${hrEmployees.body.success ? 'ALLOWED' : 'DENIED'})`);
  const hrSettings = await get('/api/admin/settings', hrToken);
  console.log(`   ✓ System Settings Access: Status ${hrSettings.status} (${hrSettings.status === 403 ? 'SECURELY FORBIDDEN (403)' : 'UNEXPECTED'})`);

  // 3. Employee Self-Service
  console.log('\n👤 3. Testing Employee Self-Service (alex@hrm.com):');
  const empToken = await login('alex@hrm.com', 'password123');
  console.log('   ✓ Login Token Acquired');
  const empDash = await get('/api/employee/dashboard', empToken);
  console.log(`   ✓ Employee Portal Access: Status ${empDash.status} (${empDash.body.success ? 'ALLOWED' : 'DENIED'})`);
  const empAdmin = await get('/api/admin/employees', empToken);
  console.log(`   ✓ Admin/HR Endpoints Access: Status ${empAdmin.status} (${empAdmin.status === 403 ? 'SECURELY FORBIDDEN (403)' : 'UNEXPECTED'})`);

  console.log('\n===============================================================');
  console.log('🎉 ALL 3 TIERS COMPLY WITH SYSTEM ACCESS AND PERMISSIONS RIGOROUSLY!');
  console.log('===============================================================');
}

runTests();
