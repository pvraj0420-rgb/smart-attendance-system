const { Department, Employee } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllDepartments = async (req, res, next) => {
  try {
    const depts = await Department.findAll({
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }]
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

    await dept.update({ status: 'INACTIVE' });
    return successResponse(res, 'Department deactivated');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
