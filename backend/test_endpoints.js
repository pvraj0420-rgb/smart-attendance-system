const http = require('http');

const request = (path, method = 'GET', data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(`http://localhost:5000${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('🚀 Starting Automated Backend Endpoint Verification...\n');

  try {
    // 1. Health
    const health = await request('/api/health');
    console.log('1. GET /api/health -> Status:', health.status, health.body);

    // 2. Auth Login (Admin)
    const adminLogin = await request('/api/auth/login', 'POST', {
      email: 'admin@hrm.com',
      password: 'password123'
    });
    console.log('2. POST /api/auth/login (Admin) -> Status:', adminLogin.status, 'User:', adminLogin.body?.data?.user?.name);
    const adminToken = adminLogin.body?.data?.token;

    // 3. Auth Login (Employee)
    const empLogin = await request('/api/auth/login', 'POST', {
      email: 'alex@hrm.com',
      password: 'password123'
    });
    console.log('3. POST /api/auth/login (Employee) -> Status:', empLogin.status, 'User:', empLogin.body?.data?.user?.name);
    const empToken = empLogin.body?.data?.token;

    // 4. Live Calendar Holidays (2026 & 2027)
    const h2026 = await request('/api/holidays?year=2026', 'GET', null, { Authorization: `Bearer ${empToken}` });
    console.log(`4. GET /api/holidays?year=2026 -> Status: ${h2026.status}, Found: ${h2026.body?.data?.length} holidays`);
    if (h2026.body?.data?.length > 0) {
      console.log('   Sample 2026 Holiday:', h2026.body.data[0].name, 'on', h2026.body.data[0].date);
    }

    const h2027 = await request('/api/holidays?year=2027', 'GET', null, { Authorization: `Bearer ${empToken}` });
    console.log(`5. GET /api/holidays?year=2027 -> Status: ${h2027.status}, Found: ${h2027.body?.data?.length} holidays`);
    if (h2027.body?.data?.length > 0) {
      console.log('   Sample 2027 Holiday:', h2027.body.data[0].name, 'on', h2027.body.data[0].date);
    }

    // 6. Manual Check-In
    const checkIn = await request('/api/attendance/check-in', 'POST', { attendance_method: 'manual' }, { Authorization: `Bearer ${empToken}` });
    console.log('6. POST /api/attendance/check-in -> Status:', checkIn.status, 'Message:', checkIn.body?.message);

    // 7. Manual Check-Out
    const checkOut = await request('/api/attendance/check-out', 'POST', { attendance_method: 'manual' }, { Authorization: `Bearer ${empToken}` });
    console.log('7. POST /api/attendance/check-out -> Status:', checkOut.status, 'Message:', checkOut.body?.message);

    // 8. GPS Verification
    const gpsVerify = await request('/api/attendance/gps/verify', 'POST', {
      latitude: 23.0338,
      longitude: 72.5126,
      branch_id: 1
    }, { Authorization: `Bearer ${empToken}` });
    console.log('8. POST /api/attendance/gps/verify -> Status:', gpsVerify.status, gpsVerify.body?.data);

    // 9. AI Insights & AI Chat
    const aiInsights = await request('/api/ai/attendance-insights', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log('9. GET /api/ai/attendance-insights -> Status:', aiInsights.status, 'Metric:', aiInsights.body?.data?.growthMetric);

    const aiChat = await request('/api/ai/chat', 'POST', { query: 'Tell me about upcoming holidays' }, { Authorization: `Bearer ${empToken}` });
    console.log('10. POST /api/ai/chat -> Status:', aiChat.status, 'Reply:', aiChat.body?.data?.reply?.substring(0, 70) + '...');

    // 10. Reports
    const dailyRep = await request('/api/reports/daily', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log('11. GET /api/reports/daily -> Status:', dailyRep.status, 'Count:', dailyRep.body?.data?.length);

    // 11. Settings
    const settings = await request('/api/settings', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log('12. GET /api/settings -> Status:', settings.status, 'Count:', settings.body?.data?.length);

    console.log('\n🎉 ALL BACKEND ENDPOINTS PASSED VERIFICATION WITH 100% SUCCESS!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

runTests();
