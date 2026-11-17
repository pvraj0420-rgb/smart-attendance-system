process.env.DB_DIALECT = process.env.DB_DIALECT || 'mysql';
const http = require('http');
const jwt = require('jsonwebtoken');
const { Employee, User, Branch, Attendance, AttendanceLog, Shift } = require('./src/models');
const initDatabase = require('./src/config/initDatabase');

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

function generateTestToken(employeeId, userId = 9999, role = 'employee') {
  return jwt.sign(
    {
      id: userId,
      email: `emp_test_${employeeId}@hrm.com`,
      name: `Test Employee ${employeeId}`,
      role,
      role_id: 2,
      employee_id: employeeId
    },
    process.env.JWT_SECRET || 'smart_attendance_secret_jwt_key_2026',
    { expiresIn: '1h' }
  );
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

async function runGPSVerificationSuite() {
  console.log('======================================================================');
  console.log('   AUTOMATIC GPS-BASED ATTENDANCE VERIFICATION SUITE - ALL SCENARIOS  ');
  console.log('======================================================================');

  try {
    // 1. Ensure DB schema consistency
    await initDatabase();

    // 2. Start server on named pipe
    const pipe = '\\\\.\\pipe\\hrm_gps_test_' + Date.now();
    process.env.TEST_PIPE = pipe;
    const app = require('./src/app');
    internalServer = app.listen(pipe);
    await new Promise(r => setTimeout(r, 200));

    // 3. Setup or get test branch (Ahmedabad HQ)
    let branch = await Branch.findOne({ where: { code: 'BR-TEST-HQ' } });
    if (!branch) {
      branch = await Branch.create({
        name: 'Ahmedabad Headquarters',
        code: 'BR-TEST-HQ',
        address: 'SG Highway, Bodakdev',
        city: 'Ahmedabad',
        latitude: 23.0225050,
        longitude: 72.5713621,
        geofence_radius: 250, // 250m
        status: 'ACTIVE'
      });
    }

    const today = new Date().toISOString().split('T')[0];

    // Helper to create or update test employee and clean today's attendance
    async function setupEmployee(code, policy, remoteAllowed, active = 'ACTIVE') {
      let emp = await Employee.findOne({ where: { employee_code: code } });
      if (!emp) {
        emp = await Employee.create({
          employee_code: code,
          first_name: code,
          last_name: 'Tester',
          email: `${code.toLowerCase()}@hrm.com`,
          branch_id: branch.id,
          attendance_policy: policy,
          remote_allowed: remoteAllowed,
          status: active,
          joining_date: '2026-01-01'
        });
      } else {
        emp.attendance_policy = policy;
        emp.remote_allowed = remoteAllowed;
        emp.status = active;
        emp.branch_id = branch.id;
        await emp.save();
      }

      // Clear today's attendance so tests can check in cleanly
      await Attendance.destroy({ where: { employee_id: emp.id, attendance_date: today } });
      return emp;
    }

    // Coordinates
    const AHMEDABAD_HQ = { latitude: 23.022510, longitude: 72.571370, accuracy: 15 }; // ~1m away from branch
    const MUMBAI = { latitude: 19.0760, longitude: 72.8777, accuracy: 20 }; // ~450km away
    const OUTSIDE_INDIA_LONDON = { latitude: 51.5074, longitude: -0.1278, accuracy: 10 }; // London
    const BANGALORE = { latitude: 12.9716, longitude: 77.5946, accuracy: 25 }; // Bangalore

    // -----------------------------------------------------------------------
    // SCENARIO 1: EMP001 (Policy: Anywhere) - Check-in at Ahmedabad -> Allowed
    // -----------------------------------------------------------------------
    console.log('\n🌐 SCENARIO 1: EMP001 | Anywhere in India | Ahmedabad');
    const emp001 = await setupEmployee('EMP001', 'ANYWHERE', false);
    const token001 = generateTestToken(emp001.id);

    const res1 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token001}`
      }
    }, {
      attendance_method: 'gps',
      latitude: AHMEDABAD_HQ.latitude,
      longitude: AHMEDABAD_HQ.longitude,
      accuracy: AHMEDABAD_HQ.accuracy
    });

    assertTest(res1.status === 200, 'EMP001 Anywhere policy allowed in Ahmedabad', `Status: ${res1.status}, Policy: ${res1.body?.data?.policyApplied}`);

    // -----------------------------------------------------------------------
    // SCENARIO 2: EMP001 (Policy: Anywhere) - Check-in at Mumbai -> Allowed
    // -----------------------------------------------------------------------
    console.log('\n🌐 SCENARIO 2: EMP001 | Anywhere in India | Mumbai');
    // Clear today's attendance to test again
    await Attendance.destroy({ where: { employee_id: emp001.id, attendance_date: today } });

    const res2 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token001}`
      }
    }, {
      attendance_method: 'gps',
      latitude: MUMBAI.latitude,
      longitude: MUMBAI.longitude,
      accuracy: MUMBAI.accuracy
    });

    assertTest(res2.status === 200, 'EMP001 Anywhere policy allowed in Mumbai', `Status: ${res2.status}`);

    // -----------------------------------------------------------------------
    // SCENARIO 3: EMP002 (Policy: Office) - Within assigned radius (250m) -> Allowed
    // -----------------------------------------------------------------------
    console.log('\n🏢 SCENARIO 3: EMP002 | Office Location | Within assigned radius');
    const emp002 = await setupEmployee('EMP002', 'OFFICE', false);
    const token002 = generateTestToken(emp002.id);

    const res3 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token002}`
      }
    }, {
      attendance_method: 'gps',
      latitude: AHMEDABAD_HQ.latitude,
      longitude: AHMEDABAD_HQ.longitude,
      accuracy: AHMEDABAD_HQ.accuracy
    });

    assertTest(res3.status === 200, 'EMP002 Office policy allowed inside geofence', `Status: ${res3.status}, Distance: ${res3.body?.data?.distanceMeters}m`);

    // -----------------------------------------------------------------------
    // SCENARIO 4: EMP002 (Policy: Office) - Outside assigned radius (Mumbai) -> Rejected
    // -----------------------------------------------------------------------
    console.log('\n🏢 SCENARIO 4: EMP002 | Office Location | Outside assigned radius');
    await Attendance.destroy({ where: { employee_id: emp002.id, attendance_date: today } });

    const res4 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token002}`
      }
    }, {
      attendance_method: 'gps',
      latitude: MUMBAI.latitude,
      longitude: MUMBAI.longitude,
      accuracy: MUMBAI.accuracy
    });

    assertTest(res4.status === 403, 'EMP002 Office policy rejected outside geofence', `Status: ${res4.status}, Message: "${res4.body?.message}"`);

    // -----------------------------------------------------------------------
    // SCENARIO 5: EMP003 (Policy: Hybrid) - Approved remote location -> Allowed
    // -----------------------------------------------------------------------
    console.log('\n💼 SCENARIO 5: EMP003 | Hybrid Attendance | Approved remote location');
    const emp003 = await setupEmployee('EMP003', 'HYBRID', true); // remote_allowed: true
    const token003 = generateTestToken(emp003.id);

    const res5 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token003}`
      }
    }, {
      attendance_method: 'gps',
      latitude: MUMBAI.latitude,
      longitude: MUMBAI.longitude,
      accuracy: MUMBAI.accuracy
    });

    assertTest(res5.status === 200, 'EMP003 Hybrid allowed at remote location when authorized', `Status: ${res5.status}, Policy: ${res5.body?.data?.policyApplied}`);

    // -----------------------------------------------------------------------
    // SCENARIO 6: EMP003 (Policy: Hybrid) - Unauthorized remote location -> Rejected
    // -----------------------------------------------------------------------
    console.log('\n💼 SCENARIO 6: EMP003 | Hybrid Attendance | Unauthorized remote location');
    emp003.remote_allowed = false;
    await emp003.save();
    await Attendance.destroy({ where: { employee_id: emp003.id, attendance_date: today } });

    const res6 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token003}`
      }
    }, {
      attendance_method: 'gps',
      latitude: MUMBAI.latitude,
      longitude: MUMBAI.longitude,
      accuracy: MUMBAI.accuracy
    });

    assertTest(res6.status === 403, 'EMP003 Hybrid rejected when unauthorized outside office', `Status: ${res6.status}, Message: "${res6.body?.message}"`);

    // -----------------------------------------------------------------------
    // SCENARIO 7: EMP004 (Policy: Anywhere) - Any permitted location in India -> Allowed
    // -----------------------------------------------------------------------
    console.log('\n🌐 SCENARIO 7: EMP004 | Anywhere in India | Bangalore');
    const emp004 = await setupEmployee('EMP004', 'ANYWHERE', false);
    const token004 = generateTestToken(emp004.id);

    const res7 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token004}`
      }
    }, {
      attendance_method: 'gps',
      latitude: BANGALORE.latitude,
      longitude: BANGALORE.longitude,
      accuracy: BANGALORE.accuracy
    });

    assertTest(res7.status === 200, 'EMP004 Anywhere policy allowed in Bangalore', `Status: ${res7.status}`);

    // -----------------------------------------------------------------------
    // SCENARIO 8: EMP005 (Policy: Office) - Outside office radius -> Rejected
    // -----------------------------------------------------------------------
    console.log('\n🏢 SCENARIO 8: EMP005 | Office Location | Outside office radius');
    const emp005 = await setupEmployee('EMP005', 'OFFICE', false);
    const token005 = generateTestToken(emp005.id);

    const res8 = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token005}`
      }
    }, {
      attendance_method: 'gps',
      latitude: BANGALORE.latitude,
      longitude: BANGALORE.longitude,
      accuracy: BANGALORE.accuracy
    });

    assertTest(res8.status === 403, 'EMP005 Office policy rejected when outside office radius', `Status: ${res8.status}`);

    // -----------------------------------------------------------------------
    // SCENARIO 9: Security & Edge Cases
    // -----------------------------------------------------------------------
    console.log('\n🛡️ SCENARIO 9: Security, Validation & Edge Cases');

    // 9a: Inactive employee account
    const empInactive = await setupEmployee('EMP_INACTIVE', 'ANYWHERE', false, 'INACTIVE');
    const tokenInactive = generateTestToken(empInactive.id);
    const resInactive = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenInactive}` }
    }, { attendance_method: 'gps', latitude: 23.0225, longitude: 72.5714 });
    assertTest(resInactive.status === 403, 'Inactive employee account rejected', `Status: ${resInactive.status}`);

    // 9b: Missing GPS coordinates (permission denied on client)
    const resNoCoords = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token001}` }
    }, { attendance_method: 'gps' });
    assertTest(resNoCoords.status === 400, 'Missing GPS coordinates rejected with 400', `Status: ${resNoCoords.status}`);

    // 9c: Outside India boundary on Anywhere policy
    await Attendance.destroy({ where: { employee_id: emp001.id, attendance_date: today } });
    const resLondon = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token001}` }
    }, {
      attendance_method: 'gps',
      latitude: OUTSIDE_INDIA_LONDON.latitude,
      longitude: OUTSIDE_INDIA_LONDON.longitude
    });
    assertTest(resLondon.status === 403, 'Anywhere in India policy rejects coordinates outside India (London)', `Status: ${resLondon.status}`);

    // 9d: Duplicate check-in prevention
    // EMP004 already checked in today in Scenario 7
    const resDuplicate = await makeRequest({
      path: '/api/attendance/check-in',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token004}` }
    }, {
      attendance_method: 'gps',
      latitude: BANGALORE.latitude,
      longitude: BANGALORE.longitude
    });
    assertTest(resDuplicate.status === 400, 'Duplicate check-in prevented on same date', `Status: ${resDuplicate.status}`);

    // 9e: Database Verification
    const attRecord = await Attendance.findOne({ where: { employee_id: emp004.id, attendance_date: today } });
    assertTest(attRecord && attRecord.policy_applied === 'Anywhere in India' && attRecord.verification_status === 'VERIFIED', 'Attendance record saved in MySQL with policy and verification status', `Policy: ${attRecord?.policy_applied}, Status: ${attRecord?.verification_status}`);

    const attLog = await AttendanceLog.findOne({ where: { employee_id: emp004.id, attendance_method: 'gps' } });
    assertTest(attLog && attLog.latitude && attLog.verification_status === 'VERIFIED', 'AttendanceLog audit entry saved in MySQL', `Method: ${attLog?.attendance_method}`);

    // -----------------------------------------------------------------------
    // SUMMARY
    // -----------------------------------------------------------------------
    console.log('\n======================================================================');
    console.log(`🎉 TEST SUMMARY: ${passedTests} / ${totalTests} SCENARIOS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('======================================================================');

    if (internalServer) internalServer.close();
    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (err) {
    console.error('Fatal test error:', err);
    if (internalServer) internalServer.close();
    process.exit(1);
  }
}

runGPSVerificationSuite();
