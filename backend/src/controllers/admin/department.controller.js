const { Department, Employee, Designation, Branch, Shift } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllDepartments = async (req, res, next) => {
  try {
    const depts = await Department.findAll({
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }],
      order: [['id', 'ASC']]
    });

    const formatted = depts.map(d => ({
      id: d.id,
      name: d.name,
      code: d.code || (d.name ? d.name.substring(0, 3).toUpperCase() : 'DEP'),
      description: d.description,
      manager_id: d.manager_id,
      manager: d.manager_id ? `Manager #${d.manager_id}` : 'Unassigned',
      employee_count: d.employees?.length || 0,
      status: d.status || 'ACTIVE'
    }));

    return successResponse(res, 'Departments retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id, {
      include: [{ model: Employee, as: 'employees' }]
    });
    if (!dept) return errorResponse(res, 'Department not found', 404);

    return successResponse(res, 'Department retrieved', dept);
  } catch (error) {
    next(error);
  }
};

const getDepartmentStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employees = await Employee.findAll({
      where: { department_id: id },
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
        { model: Designation, as: 'designation', attributes: ['id', 'name'] },
        { model: Branch, as: 'branch', attributes: ['id', 'name', 'city'] },
        { model: Shift, as: 'shift', attributes: ['id', 'name', 'start_time', 'end_time'] }
      ],
      order: [['id', 'ASC']]
    });

    const formatted = employees.map(emp => ({
      id: emp.id,
      employee_code: emp.employee_code,
      first_name: emp.first_name,
      last_name: emp.last_name,
      name: `${emp.first_name} ${emp.last_name}`,
      email: emp.email,
      phone: emp.phone,
      department_id: emp.department_id,
      department: emp.department?.name || 'General',
      designation_id: emp.designation_id,
      designation: emp.designation?.name || 'Associate',
      branch_id: emp.branch_id,
      branch: emp.branch?.name || 'Main HQ',
      shift_id: emp.shift_id,
      shift: emp.shift?.name || 'General Morning',
      avatar: emp.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.first_name + ' ' + emp.last_name)}&background=00B8B0&color=fff`,
      status: emp.status
    }));

    return successResponse(res, 'Department staff retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const assignDepartmentStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { employee_id } = req.body;
    if (!employee_id) return errorResponse(res, 'Employee ID is required', 400);

    const emp = await Employee.findByPk(employee_id);
    if (!emp) return errorResponse(res, 'Employee not found', 404);

    await emp.update({ department_id: id });
    return successResponse(res, 'Staff assigned to department successfully', emp);
  } catch (error) {
    next(error);
  }
};

const removeDepartmentStaff = async (req, res, next) => {
  try {
    const { id, employeeId } = req.params;
    const emp = await Employee.findByPk(employeeId);
    if (!emp) return errorResponse(res, 'Employee not found', 404);

    await emp.update({ department_id: null });
    return successResponse(res, 'Staff removed from department successfully');
  } catch (error) {
    next(error);
  }
};

const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, manager_id } = req.body;
    if (!name) return errorResponse(res, 'Department name is required', 400);

    const dept = await Department.create({
      name,
      code: code || name.substring(0, 3).toUpperCase(),
      description,
      manager_id,
      status: 'ACTIVE'
    });
    return successResponse(res, 'Department created', dept, 201);
  } catch (error) {
    next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id);
    if (!dept) return errorResponse(res, 'Department not found', 404);

    await dept.update(req.body);
    return successResponse(res, 'Department updated', dept);
  } catch (error) {
    next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id);
    if (!dept) return errorResponse(res, 'Department not found', 404);

    // If permanent deletion requested or no active employees
    const empCount = await Employee.count({ where: { department_id: id } });
    if (empCount > 0) {
      // Unassign employees before deletion or mark inactive
      await Employee.update({ department_id: null }, { where: { department_id: id } });
    }

    try {
      await dept.destroy();
      return successResponse(res, 'Department deleted successfully');
    } catch (e) {
      await dept.update({ status: 'INACTIVE' });
      return successResponse(res, 'Department deactivated');
    }
  } catch (error) {
    next(error);
  }
};

const bulkImportDepartments = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'No department records provided for import', 400);
    }
    const created = [];
    for (const rec of records) {
      const name = rec.name || rec['Department Name'] || rec['department_name'] || rec['Department'];
      if (!name || !name.trim()) continue;
      const code = rec.code || rec['Department Code'] || rec['department_code'] || rec['Code'] || name.trim().substring(0, 3).toUpperCase();
      const description = rec.description || rec['Description'] || '';

      const [dept] = await Department.findOrCreate({
        where: { name: name.trim() },
        defaults: {
          code: code.trim(),
          description,
          status: 'ACTIVE'
        }
      });
      created.push(dept);
    }
    return successResponse(res, `Successfully imported ${created.length} departments`, { count: created.length, created });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  getDepartmentStaff,
  assignDepartmentStaff,
  removeDepartmentStaff,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  bulkImportDepartments
};
