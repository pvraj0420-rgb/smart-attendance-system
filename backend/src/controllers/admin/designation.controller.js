const { Designation, Department, Employee } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllDesignations = async (req, res, next) => {
  try {
    const designations = await Designation.findAll({
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name'] },
        { model: Employee, as: 'employees', attributes: ['id'] }
      ]
    });

    const formatted = designations.map(d => ({
      id: d.id,
      name: d.name,
      description: d.description,
      department_id: d.department_id,
      department: d.department?.name || 'General',
      employee_count: d.employees?.length || 0,
      status: d.status
    }));

    return successResponse(res, 'Designations retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const getDesignationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const designation = await Designation.findByPk(id, {
      include: [{ model: Department, as: 'department' }, { model: Employee, as: 'employees' }]
    });
    if (!designation) return errorResponse(res, 'Designation not found', 404);

    return successResponse(res, 'Designation retrieved', designation);
  } catch (error) {
    next(error);
  }
};

const createDesignation = async (req, res, next) => {
  try {
    const { name, description, department_id } = req.body;
    if (!name) return errorResponse(res, 'Designation name is required', 400);

    const desig = await Designation.create({
      name,
      description,
      department_id: department_id || null,
      status: 'ACTIVE'
    });
    return successResponse(res, 'Designation created', desig, 201);
  } catch (error) {
    next(error);
  }
};

const updateDesignation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const desig = await Designation.findByPk(id);
    if (!desig) return errorResponse(res, 'Designation not found', 404);

    await desig.update(req.body);
    return successResponse(res, 'Designation updated', desig);
  } catch (error) {
    next(error);
  }
};

const deleteDesignation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const desig = await Designation.findByPk(id);
    if (!desig) return errorResponse(res, 'Designation not found', 404);

    await desig.update({ status: 'INACTIVE' });
    return successResponse(res, 'Designation deactivated');
  } catch (error) {
    next(error);
  }
};

const bulkImportDesignations = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'No designation records provided for import', 400);
    }
    const created = [];
    for (const rec of records) {
      const name = rec.name || rec['Designation Name'] || rec['designation_name'] || rec['Designation'] || rec['Title'];
      if (!name || !name.trim()) continue;
      const description = rec.description || rec['Description'] || '';
      let departmentId = rec.department_id || rec['Department ID'] || null;
      const deptName = rec.department || rec['Department'] || rec['Department Name'];
      if (!departmentId && deptName) {
        const dept = await Department.findOne({ where: { name: deptName.toString().trim() } });
        if (dept) departmentId = dept.id;
      }

      const [desig] = await Designation.findOrCreate({
        where: { name: name.trim() },
        defaults: {
          description,
          department_id: departmentId,
          status: 'ACTIVE'
        }
      });
      created.push(desig);
    }
    return successResponse(res, `Successfully imported ${created.length} designations`, { count: created.length, created });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDesignations,
  getDesignationById,
  createDesignation,
  updateDesignation,
  deleteDesignation,
  bulkImportDesignations
};
