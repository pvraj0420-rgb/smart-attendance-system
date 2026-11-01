const { Branch, Employee } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllBranches = async (req, res, next) => {
  try {
    const branches = await Branch.findAll({
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }]
    });

    const formatted = branches.map(b => ({
      id: b.id,
      code: b.code,
      name: b.name,
      address: b.address,
      city: b.city,
      latitude: b.latitude ? parseFloat(b.latitude) : null,
      longitude: b.longitude ? parseFloat(b.longitude) : null,
      geofence_radius: b.geofence_radius,
      manager: b.manager_id ? `Manager #${b.manager_id}` : 'Unassigned',
      employee_count: b.employees?.length || 0,
      status: b.status
    }));

    return successResponse(res, 'Branches retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const getBranchById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByPk(id, {
      include: [{ model: Employee, as: 'employees' }]
    });
    if (!branch) return errorResponse(res, 'Branch not found', 404);

    return successResponse(res, 'Branch retrieved', branch);
  } catch (error) {
    next(error);
  }
};

const createBranch = async (req, res, next) => {
  try {
    const { name, code, address, city, latitude, longitude, geofence_radius, manager_id } = req.body;
    if (!name || !address) {
      return errorResponse(res, 'Branch name and address are required', 400);
    }

    const count = await Branch.count();
    const branchCode = code || `BR-00${count + 1}`;

    const branch = await Branch.create({
      name,
      code: branchCode,
      address,
      city: city || null,
      latitude: latitude !== undefined && latitude !== null ? parseFloat(latitude) : null,
      longitude: longitude !== undefined && longitude !== null ? parseFloat(longitude) : null,
      geofence_radius: geofence_radius || 300,
      manager_id: manager_id || null,
      status: 'ACTIVE'
    });

    return successResponse(res, 'Branch created successfully', branch, 201);
  } catch (error) {
    next(error);
  }
};

const updateBranch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByPk(id);
    if (!branch) return errorResponse(res, 'Branch not found', 404);

    await branch.update(req.body);
    return successResponse(res, 'Branch updated successfully', branch);
  } catch (error) {
    next(error);
  }
};

const deleteBranch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByPk(id);
    if (!branch) return errorResponse(res, 'Branch not found', 404);

    await branch.update({ status: 'INACTIVE' });
    return successResponse(res, 'Branch deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch
};
