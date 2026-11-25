const fs = require('fs');
const path = require('path');
const {
  sequelize,
  Employee,
  Department,
  Designation,
  Branch,
  Shift,
  EmployeeDocument,
  AuditLog,
  RFIDCard,
  Attendance,
  AttendanceLog,
  AttendanceCorrection,
  Leave,
  Payroll,
  SupportTicket,
  User,
  UserPermission,
  Notification,
  LoginLog
} = require('../../models');
const permissionService = require('../../services/permissionService');
const {
  successResponse,
  errorResponse,
  generateNextEmployeeCode,
  generateNextRFIDCardNumber
} = require('../../utils/response');

const getAllEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.findAll({
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
        { model: Designation, as: 'designation', attributes: ['id', 'name'] },
        { model: Branch, as: 'branch', attributes: ['id', 'name', 'city'] },
        { model: Shift, as: 'shift', attributes: ['id', 'name', 'start_time', 'end_time'] }
      ],
      order: [['id', 'ASC']]
    });

    // Format for frontend convenience
    const formatted = employees.map(emp => ({
      id: emp.id,
      employee_code: emp.employee_code,
      first_name: emp.first_name,
      last_name: emp.last_name,
      name: `${emp.first_name} ${emp.last_name}`,
      email: emp.email,
      phone: emp.phone,
      address: emp.address,
      date_of_birth: emp.date_of_birth,
      joining_date: emp.joining_date,
      department_id: emp.department_id,
      department: emp.department?.name || 'General',
      designation_id: emp.designation_id,
      designation: emp.designation?.name || 'Associate',
      branch_id: emp.branch_id,
      branch: emp.branch?.name || 'Main HQ',
      shift_id: emp.shift_id,
      shift: emp.shift?.name || 'General Morning',
      employment_type: emp.employment_type,
      salary: emp.salary,
      emergency_contact: emp.emergency_contact,
      avatar: emp.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.first_name + ' ' + emp.last_name)}&background=2563eb&color=fff`,
      rfid_card_number: emp.rfid_card_number,
      attendance_pin: emp.attendance_pin || '1234',
      attendance_policy: emp.attendance_policy || 'OFFICE',
      remote_allowed: Boolean(emp.remote_allowed),
      status: emp.status
    }));

    return successResponse(res, 'Employees list retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Data-level authorization
    const isOwner = req.user?.employee_id && Number(req.user.employee_id) === Number(id);
    const hasOrgView = await permissionService.hasPermission(req.user?.id, 'employee.view');

    if (!hasOrgView && !isOwner) {
      return errorResponse(res, 'Forbidden: You do not have permission to view other employee records.', 403);
    }

    const employee = await Employee.findByPk(id, {
      include: [
        { model: Department, as: 'department' },
        { model: Designation, as: 'designation' },
        { model: Branch, as: 'branch' },
        { model: Shift, as: 'shift' },
        { model: EmployeeDocument, as: 'documents' }
      ]
    });

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    return successResponse(res, 'Employee retrieved successfully', employee);
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      department_id,
      designation_id,
      branch_id,
      shift_id,
      salary,
      employment_type,
      joining_date,
      emergency_contact
    } = req.body;

    if (!first_name || !last_name || !email) {
      return errorResponse(res, 'First name, last name, and email are required', 400);
    }

    // Generate unique code using persistent sequence counter to prevent reusing deleted IDs
    const employee_code = await generateNextEmployeeCode();
    const rfidCardNumber = req.body.rfid_card_number || generateNextRFIDCardNumber();
    const attendancePin = req.body.attendance_pin || Math.floor(1000 + Math.random() * 9000).toString();

    const newEmp = await Employee.create({
      employee_code,
      first_name,
      last_name,
      email,
      phone: phone || null,
      joining_date: joining_date || new Date().toISOString().split('T')[0],
      department_id: department_id || null,
      designation_id: designation_id || null,
      branch_id: branch_id || null,
      shift_id: shift_id || null,
      salary: salary ? parseFloat(salary) : 0,
      employment_type: employment_type || 'Full-Time',
      emergency_contact: emergency_contact || null,
      photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(first_name + ' ' + last_name)}&background=2563eb&color=fff`,
      rfid_card_number: rfidCardNumber,
      attendance_pin: attendancePin,
      attendance_policy: req.body.attendance_policy || 'OFFICE',
      remote_allowed: Boolean(req.body.remote_allowed),
      status: 'ACTIVE'
    });

    await RFIDCard.create({
      employee_id: newEmp.id,
      card_uid: rfidCardNumber,
      status: 'ACTIVE',
      assigned_at: new Date()
    }).catch(() => null);

    // Log action
    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || 'Admin',
      action: 'CREATE_EMPLOYEE',
      module: 'EMPLOYEES',
      description: `Created new employee ${newEmp.first_name} ${newEmp.last_name} (${employee_code})`
    });

    return successResponse(res, 'Employee created successfully', newEmp, 201);
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByPk(id);

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    await employee.update(req.body);

    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || 'Admin',
      action: 'UPDATE_EMPLOYEE',
      module: 'EMPLOYEES',
      description: `Updated employee ${employee.first_name} ${employee.last_name}`
    });

    return successResponse(res, 'Employee updated successfully', employee);
  } catch (error) {
    next(error);
  }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByPk(id);

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    // Protect root employee (ID 1)
    if (parseInt(id, 10) === 1) {
      return errorResponse(res, 'Root Administrator profile cannot be deleted.', 400);
    }

    const employeeFullName = `${employee.first_name} ${employee.last_name}`;
    const employeeCode = employee.employee_code;

    // 1. Gather all associated documents to physically delete exclusively owned files
    const documents = await EmployeeDocument.findAll({ where: { employee_id: id } });
    for (const doc of documents) {
      if (doc.file_path && !doc.file_path.startsWith('http')) {
        const filename = path.basename(doc.file_path);
        const fullPath = path.join(__dirname, '../../../uploads', filename);
        if (fs.existsSync(fullPath)) {
          try {
            fs.unlinkSync(fullPath);
          } catch (fileErr) {
            console.warn('Physical document deletion notice:', fileErr.message);
          }
        }
      }
    }

    // Gather and delete local avatar image if stored on disk
    if (employee.photo && !employee.photo.startsWith('http')) {
      const filename = path.basename(employee.photo);
      const fullPath = path.join(__dirname, '../../../uploads', filename);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (photoErr) {}
      }
    }

    // 2. Perform complete cascade profile cleanup in a transaction
    await sequelize.transaction(async (t) => {
      // Unlink subordinate employees
      await Employee.update(
        { manager_id: null },
        { where: { manager_id: id }, transaction: t }
      );

      // Clean up department manager references
      try {
        await Department.update(
          { manager_id: null },
          { where: { manager_id: id }, transaction: t }
        );
      } catch (deptErr) {}

      // Delete exclusively associated documents
      await EmployeeDocument.destroy({ where: { employee_id: id }, transaction: t });

      // Delete assigned RFID cards
      await RFIDCard.destroy({ where: { employee_id: id }, transaction: t });

      // Delete attendance corrections
      await AttendanceCorrection.destroy({ where: { employee_id: id }, transaction: t });

      // Delete attendance logs
      await AttendanceLog.destroy({ where: { employee_id: id }, transaction: t });

      // Delete attendance records
      await Attendance.destroy({ where: { employee_id: id }, transaction: t });

      // Delete leaves
      await Leave.destroy({ where: { employee_id: id }, transaction: t });

      // Delete payroll
      await Payroll.destroy({ where: { employee_id: id }, transaction: t });

      // Delete support tickets
      await SupportTicket.destroy({ where: { employee_id: id }, transaction: t });

      // If user account is linked to this employee, delete user and user-specific data
      const linkedUser = await User.findOne({ where: { employee_id: id }, transaction: t });
      if (linkedUser && linkedUser.id !== 1) {
        await UserPermission.destroy({ where: { user_id: linkedUser.id }, transaction: t });
        await Notification.destroy({ where: { user_id: linkedUser.id }, transaction: t });
        await LoginLog.destroy({ where: { user_id: linkedUser.id }, transaction: t });
        await permissionService.invalidateCache(linkedUser.id);
        await linkedUser.destroy({ transaction: t });
      }

      // Delete the employee record itself
      await employee.destroy({ transaction: t });
    });

    // 3. Audit log the permanent profile deletion
    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Admin',
      action: 'DELETE_EMPLOYEE_PROFILE',
      module: 'EMPLOYEES',
      description: `Permanently deleted employee profile and associated records for ${employeeFullName} (${employeeCode}, ID: ${id})`
    }).catch(() => {});

    return successResponse(
      res,
      `Employee profile '${employeeFullName}' (${employeeCode}) and all exclusively associated records were permanently deleted.`
    );
  } catch (error) {
    next(error);
  }
};

const bulkImportEmployees = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'Invalid or empty records list for import', 400);
    }

    const createdList = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const firstName = rec.first_name || rec['First Name'] || rec['firstName'] || rec['first name'] || '';
      const lastName = rec.last_name || rec['Last Name'] || rec['lastName'] || rec['last name'] || '';
      const email = rec.email || rec['Email'] || rec['email'] || '';
      const phone = rec.phone || rec['Phone'] || rec['phone'] || null;
      const salary = rec.salary || rec['Salary'] || rec['salary'] || 50000;
      const empType = rec.employment_type || rec['Employment Type'] || rec['employment_type'] || 'Full-Time';

      if (!firstName || !lastName || !email) continue;

      // Check if employee already exists by email
      const existing = await Employee.findOne({ where: { email } });
      if (existing) continue;

      const employee_code =
        rec.employee_code ||
        rec['Employee ID'] ||
        rec['Employee Code'] ||
        rec['employee_code'] ||
        (await generateNextEmployeeCode());

      const rfidCardNumber = rec.rfid_card_number || generateNextRFIDCardNumber();
      const attendancePin = rec.attendance_pin || Math.floor(1000 + Math.random() * 9000).toString();

      const emp = await Employee.create({
        employee_code,
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        joining_date: rec.joining_date || rec['Joining Date'] || new Date().toISOString().split('T')[0],
        department_id: rec.department_id || rec['Department ID'] || null,
        designation_id: rec.designation_id || rec['Designation ID'] || null,
        branch_id: rec.branch_id || rec['Branch ID'] || null,
        shift_id: rec.shift_id || rec['Shift ID'] || null,
        salary: salary ? parseFloat(salary) : 50000,
        employment_type: empType,
        emergency_contact: rec.emergency_contact || rec['Emergency Contact'] || null,
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstName + ' ' + lastName)}&background=2563eb&color=fff`,
        rfid_card_number: rfidCardNumber,
        attendance_pin: attendancePin,
        status: 'ACTIVE'
      });
      createdList.push(emp);
    }

    if (AuditLog) {
      await AuditLog.create({
        user_id: req.user?.id || null,
        user_name: req.user?.name || 'Admin',
        action: 'BULK_IMPORT_EMPLOYEES',
        module: 'EMPLOYEES',
        description: `Bulk imported ${createdList.length} employee records`
      }).catch((e) => console.error(e));
    }

    return successResponse(res, `Successfully imported ${createdList.length} employees`, { count: createdList.length, createdList });
  } catch (error) {
    next(error);
  }
};

const updateEmployeeStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const employee = await Employee.findByPk(id);

    if (!employee) {
      return errorResponse(res, 'Employee not found', 404);
    }

    employee.status = status || 'ACTIVE';
    await employee.save();

    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || 'Admin',
      action: 'UPDATE_EMPLOYEE_STATUS',
      module: 'EMPLOYEES',
      description: `Updated status for employee ${employee.first_name} ${employee.last_name} to ${employee.status}`
    });

    return successResponse(res, `Employee status updated to ${employee.status}`, employee);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
  bulkImportEmployees
};

