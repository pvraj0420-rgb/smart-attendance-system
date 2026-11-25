const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const {
  User,
  Employee,
  Role,
  Department,
  Designation,
  Branch,
  Shift,
  LoginLog,
  AuditLog,
  RFIDCard
} = require('../models');
const permissionService = require('../services/permissionService');
const {
  successResponse,
  errorResponse,
  generateNextEmployeeCode,
  generateNextRFIDCardNumber
} = require('../utils/response');

const generateToken = (user, employee) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      role_id: user.role_id,
      employee_id: user.employee_id || employee?.id
    },
    process.env.JWT_SECRET || 'smart_attendance_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Universal Login Endpoint
 * Endpoint: POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return errorResponse(res, 'Email and password are required', 400);
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      where: { email: cleanEmail },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: Branch, as: 'branch' },
            { model: Shift, as: 'shift' }
          ]
        },
        { model: Role, as: 'role_details' }
      ]
    });

    const ipAddress = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const device = req.headers['user-agent'] || 'Web Browser';

    if (!user) {
      await LoginLog.create({
        user_id: null,
        user_email: cleanEmail,
        ip_address: ipAddress,
        device_information: device,
        login_status: 'FAILED'
      });
      return errorResponse(res, 'Invalid email or password', 401);
    }

    if (user.status !== 'ACTIVE') {
      return errorResponse(res, 'Account is inactive. Please contact your administrator.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password).catch(() => false);

    if (!isMatch) {
      await LoginLog.create({
        user_id: user.id,
        user_email: cleanEmail,
        ip_address: ipAddress,
        device_information: device,
        login_status: 'FAILED'
      });
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    await LoginLog.create({
      user_id: user.id,
      user_email: cleanEmail,
      ip_address: ipAddress,
      device_information: device,
      login_status: 'SUCCESS'
    });

    const token = generateToken(user, user.employee);
    const effectivePermissions = await permissionService.getEffectivePermissions(user.id);

    return successResponse(res, 'Login successful', {
      token,
      user: {
        id: user.id,
        employee_id: user.employee_id,
        name: user.name,
        email: user.email,
        role: user.role,
        role_id: user.role_id,
        status: user.status,
        permissions: effectivePermissions,
        effective_permissions: effectivePermissions,
        role_details: user.role_details,
        employee: user.employee
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Universal Registration Endpoint
 * Endpoint: POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      name,
      email,
      password,
      role = 'employee',
      phone,
      department_id,
      designation_id,
      branch_id,
      shift_id
    } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required', 400);
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: cleanEmail } });
    if (existingUser) {
      return errorResponse(res, 'An account with this email address already exists. Please sign in.', 409);
    }

    // Determine names
    let fName = first_name;
    let lName = last_name;
    if (!fName && name) {
      const parts = name.trim().split(' ');
      fName = parts[0];
      lName = parts.slice(1).join(' ') || 'User';
    }
    fName = fName || 'New';
    lName = lName || 'Member';
    const fullName = `${fName} ${lName}`;

    // Security Hardening: Public registration ALWAYS assigns standard employee role
    const normalizedRole = 'employee';
    let targetRoleId = 2;
    const roleRecord = await Role.findOne({ where: { name: 'employee' } });
    if (roleRecord) targetRoleId = roleRecord.id;

    // Get default department, branch, shift if not provided
    let deptId = department_id;
    if (!deptId) {
      const defaultDept = await Department.findOne({ where: { status: 'ACTIVE' } });
      deptId = defaultDept ? defaultDept.id : 1;
    }

    let brId = branch_id;
    if (!brId) {
      const defaultBranch = await Branch.findOne({ where: { status: 'ACTIVE' } });
      brId = defaultBranch ? defaultBranch.id : 1;
    }

    let shId = shift_id;
    if (!shId) {
      const defaultShift = await Shift.findOne({ where: { status: 'ACTIVE' } });
      shId = defaultShift ? defaultShift.id : 1;
    }

    let desId = designation_id;
    if (!desId) {
      const defaultDesig = await Designation.findOne({ where: { department_id: deptId } }) || await Designation.findOne();
      desId = defaultDesig ? defaultDesig.id : 1;
    }

    // Auto-generate employee code using sequence generator, attendance PIN, and RFID badge
    const employeeCode = await generateNextEmployeeCode();
    const attendancePin = req.body.attendance_pin || Math.floor(1000 + Math.random() * 9000).toString();
    const rfidCardNumber = req.body.rfid_card_number || generateNextRFIDCardNumber();

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    // Create Employee record
    const employee = await Employee.create({
      employee_code: employeeCode,
      first_name: fName,
      last_name: lName,
      email: cleanEmail,
      phone: phone || '+1 555 010 0000',
      department_id: deptId,
      designation_id: desId,
      branch_id: brId,
      shift_id: shId,
      salary: normalizedRole === 'hr_admin' ? 90000.00 : 75000.00,
      joining_date: now.toISOString().split('T')[0],
      rfid_card_number: rfidCardNumber,
      attendance_pin: attendancePin,
      status: 'ACTIVE',
      photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=2563eb&color=fff`
    });

    // Auto-provision RFID Card record in database
    await RFIDCard.create({
      employee_id: employee.id,
      card_uid: rfidCardNumber,
      status: 'ACTIVE',
      assigned_at: now
    }).catch(() => null);

    // Create User record
    const user = await User.create({
      employee_id: employee.id,
      role_id: targetRoleId,
      name: fullName,
      email: cleanEmail,
      password: hashedPassword,
      role: normalizedRole,
      status: 'ACTIVE',
      last_login: now
    });

    // Fetch complete employee associations
    const fullEmployee = await Employee.findByPk(employee.id, {
      include: [
        { model: Department, as: 'department' },
        { model: Designation, as: 'designation' },
        { model: Branch, as: 'branch' },
        { model: Shift, as: 'shift' }
      ]
    });

    const ipAddress = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const device = req.headers['user-agent'] || 'Web Browser';

    await LoginLog.create({
      user_id: user.id,
      user_email: cleanEmail,
      ip_address: ipAddress,
      device_information: device,
      login_status: 'SUCCESS'
    });

    await AuditLog.create({
      user_id: user.id,
      user_name: fullName,
      action: 'USER_REGISTER',
      module: 'AUTH',
      description: `New ${normalizedRole} account registered for ${fullName} (${cleanEmail})`,
      ip_address: ipAddress
    });

    const token = generateToken(user, fullEmployee);
    const effectivePermissions = await permissionService.getEffectivePermissions(user.id);

    return successResponse(res, 'Registration successful', {
      token,
      user: {
        id: user.id,
        employee_id: user.employee_id,
        name: user.name,
        email: user.email,
        role: user.role,
        role_id: user.role_id,
        status: user.status,
        permissions: effectivePermissions,
        effective_permissions: effectivePermissions,
        employee: fullEmployee
      }
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Google Sign-In & Single Sign-On Endpoint
 * Endpoint: POST /api/auth/google
 */
const googleAuth = async (req, res, next) => {
  try {
    const { email, name, photo, googleId, role = 'employee' } = req.body;

    if (!email) {
      return errorResponse(res, 'Google email is required', 400);
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = await User.findOne({
      where: { email: cleanEmail },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: Branch, as: 'branch' },
            { model: Shift, as: 'shift' }
          ]
        },
        { model: Role, as: 'role_details' }
      ]
    });

    const ipAddress = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const device = req.headers['user-agent'] || 'Google SSO';

    if (!user) {
      // Auto-provision new Google account
      const fullName = name || 'Google User';
      const parts = fullName.split(' ');
      const fName = parts[0] || 'Google';
      const lName = parts.slice(1).join(' ') || 'User';

      // Security Hardening: Default to standard employee
      const normalizedRole = 'employee';
      let targetRoleId = 2;
      const roleRecord = await Role.findOne({ where: { name: 'employee' } });
      if (roleRecord) targetRoleId = roleRecord.id;

      const defaultDept = await Department.findOne({ where: { status: 'ACTIVE' } });
      const defaultBranch = await Branch.findOne({ where: { status: 'ACTIVE' } });
      const defaultShift = await Shift.findOne({ where: { status: 'ACTIVE' } });
      const defaultDesig = await Designation.findOne();

      const employeeCode = await generateNextEmployeeCode();
      const attendancePin = Math.floor(1000 + Math.random() * 9000).toString();
      const rfidCardNumber = generateNextRFIDCardNumber();
      const randomPassword = await bcrypt.hash(`google_${googleId || Date.now()}`, 10);
      const now = new Date();

      const employee = await Employee.create({
        employee_code: employeeCode,
        first_name: fName,
        last_name: lName,
        email: cleanEmail,
        phone: '+1 555 019 9000',
        department_id: defaultDept ? defaultDept.id : 1,
        designation_id: defaultDesig ? defaultDesig.id : 1,
        branch_id: defaultBranch ? defaultBranch.id : 1,
        shift_id: defaultShift ? defaultShift.id : 1,
        salary: normalizedRole === 'hr_admin' ? 90000.00 : 75000.00,
        joining_date: now.toISOString().split('T')[0],
        rfid_card_number: rfidCardNumber,
        attendance_pin: attendancePin,
        status: 'ACTIVE',
        photo: photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=2563eb&color=fff`
      });

      // Auto-provision RFID Card record in database
      await RFIDCard.create({
        employee_id: employee.id,
        card_uid: rfidCardNumber,
        status: 'ACTIVE',
        assigned_at: now
      }).catch(() => null);

      user = await User.create({
        employee_id: employee.id,
        role_id: targetRoleId,
        name: fullName,
        email: cleanEmail,
        password: randomPassword,
        role: normalizedRole,
        status: 'ACTIVE',
        last_login: now
      });

      const fullEmployee = await Employee.findByPk(employee.id, {
        include: [
          { model: Department, as: 'department' },
          { model: Designation, as: 'designation' },
          { model: Branch, as: 'branch' },
          { model: Shift, as: 'shift' }
        ]
      });
      user.employee = fullEmployee;
    } else {
      user.last_login = new Date();
      await user.save();
    }

    await LoginLog.create({
      user_id: user.id,
      user_email: cleanEmail,
      ip_address: ipAddress,
      device_information: device,
      login_status: 'SUCCESS'
    });

    const token = generateToken(user, user.employee);
    const effectivePermissions = await permissionService.getEffectivePermissions(user.id);

    return successResponse(res, 'Google Sign-In successful', {
      token,
      user: {
        id: user.id,
        employee_id: user.employee_id,
        name: user.name,
        email: user.email,
        role: user.role,
        role_id: user.role_id,
        status: user.status,
        permissions: effectivePermissions,
        effective_permissions: effectivePermissions,
        employee: user.employee
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Public Registration Meta Options (Departments, Branches, Shifts)
 * Endpoint: GET /api/auth/meta
 */
const getAuthMeta = async (req, res, next) => {
  try {
    const [departments, branches, shifts, adminUser, hrUser, latestEmployeeUser] = await Promise.all([
      Department.findAll({ where: { status: 'ACTIVE' }, attributes: ['id', 'name', 'code'] }),
      Branch.findAll({ where: { status: 'ACTIVE' }, attributes: ['id', 'name', 'city', 'address', 'geofence_radius'] }),
      Shift.findAll({ where: { status: 'ACTIVE' }, attributes: ['id', 'name', 'type', 'start_time', 'end_time'] }),
      User.findOne({
        where: { role: 'admin', status: 'ACTIVE' },
        attributes: ['id', 'name', 'email'],
        order: [['id', 'ASC']]
      }).catch(() => null),
      User.findOne({
        where: { role: 'hr_admin', status: 'ACTIVE' },
        attributes: ['id', 'name', 'email'],
        order: [['id', 'ASC']]
      }).catch(() => null),
      User.findOne({
        where: { role: 'employee', status: 'ACTIVE' },
        attributes: ['id', 'name', 'email'],
        order: [['id', 'DESC']]
      }).catch(() => null)
    ]);

    return successResponse(res, 'Registration metadata retrieved', {
      departments,
      branches,
      shifts,
      quick_profiles: {
        admin: {
          name: adminUser?.name || 'Admin',
          email: adminUser?.email || 'admin@hrm.com',
          role: 'SUPER_ADMIN'
        },
        hr: {
          name: hrUser?.name || 'HR Manager',
          email: hrUser?.email || 'hr@example.com',
          role: 'HR_MANAGER'
        },
        employee: {
          name: latestEmployeeUser?.name || 'Employee',
          email: latestEmployeeUser?.email || 'alex@hrm.com',
          role: 'EMPLOYEE'
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin Login Alias
 * Endpoint: POST /api/auth/admin/login
 */
const adminLogin = async (req, res, next) => {
  return login(req, res, next);
};

/**
 * Employee Login Alias
 * Endpoint: POST /api/auth/employee/login
 */
const employeeLogin = async (req, res, next) => {
  return login(req, res, next);
};

/**
 * Get Current Authenticated User Profile
 * Endpoint: GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthenticated', 401);

    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: Branch, as: 'branch' },
            { model: Shift, as: 'shift' }
          ]
        },
        { model: Role, as: 'role_details' }
      ]
    });

    if (!user) return errorResponse(res, 'User not found', 404);

    const effectivePermissions = await permissionService.getEffectivePermissions(userId);

    const userData = user.toJSON();
    userData.permissions = effectivePermissions;
    userData.effective_permissions = effectivePermissions;

    return successResponse(res, 'Profile retrieved successfully', { user: userData });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Profile
 * Endpoint: PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthenticated', 401);

    const { name, phone, address, emergency_contact, photo } = req.body;

    const user = await User.findByPk(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    if (name) user.name = name.trim();
    await user.save();

    if (user.employee_id) {
      const employee = await Employee.findByPk(user.employee_id);
      if (employee) {
        if (name) {
          const parts = name.trim().split(' ');
          employee.first_name = parts[0] || employee.first_name;
          employee.last_name = parts.slice(1).join(' ') || employee.last_name;
        }
        if (phone !== undefined) employee.phone = phone;
        if (address !== undefined) employee.address = address;
        if (emergency_contact !== undefined) employee.emergency_contact = emergency_contact;
        if (photo !== undefined) employee.photo = photo;
        await employee.save();
      }
    }

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [
            { model: Department, as: 'department' },
            { model: Designation, as: 'designation' },
            { model: Branch, as: 'branch' },
            { model: Shift, as: 'shift' }
          ]
        },
        { model: Role, as: 'role_details' }
      ]
    });

    await AuditLog.create({
      user_id: user.id,
      user_name: user.name,
      action: 'UPDATE_PROFILE',
      module: 'PROFILE',
      description: `User '${user.name}' updated their personal profile details`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => {});

    return successResponse(res, 'Profile updated successfully', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};

/**
 * Change Password
 * Endpoint: PUT /api/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthenticated', 401);

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Both current and new password are required', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 'New password must be at least 6 characters', 400);
    }

    const user = await User.findByPk(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    await AuditLog.create({
      user_id: user.id,
      user_name: user.name,
      action: 'CHANGE_PASSWORD',
      module: 'SECURITY',
      description: `User '${user.name}' changed their account password`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => {});

    return successResponse(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Logout
 * Endpoint: POST /api/auth/logout
 */
const logout = async (req, res) => {
  return successResponse(res, 'Logged out successfully');
};

module.exports = {
  login,
  register,
  googleAuth,
  getAuthMeta,
  adminLogin,
  employeeLogin,
  getMe,
  updateProfile,
  changePassword,
  logout
};
