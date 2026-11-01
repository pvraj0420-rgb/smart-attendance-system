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

    const updateData = { ...req.body };
    if (updateData.latitude !== undefined && updateData.latitude !== null && updateData.latitude !== '') {
      updateData.latitude = parseFloat(updateData.latitude);
    }
    if (updateData.longitude !== undefined && updateData.longitude !== null && updateData.longitude !== '') {
      updateData.longitude = parseFloat(updateData.longitude);
    }
    if (updateData.geofence_radius !== undefined && updateData.geofence_radius !== null && updateData.geofence_radius !== '') {
      updateData.geofence_radius = parseInt(updateData.geofence_radius, 10);
    }

    await branch.update(updateData);
    return successResponse(res, 'Branch updated successfully', branch);
  } catch (error) {
    next(error);
  }
};

const deleteBranch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByPk(id, {
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }]
    });
    if (!branch) return errorResponse(res, 'Branch not found', 404);

    const empCount = branch.employees?.length || 0;
    if (empCount > 0) {
      await branch.update({ status: 'INACTIVE' });
      return successResponse(res, `Branch has ${empCount} assigned employee(s). Status updated to INACTIVE.`);
    }

    try {
      await branch.destroy();
      return successResponse(res, 'Branch deleted successfully');
    } catch {
      await branch.update({ status: 'INACTIVE' });
      return successResponse(res, 'Branch deactivated successfully');
    }
  } catch (error) {
    next(error);
  }
};

const bulkImportBranches = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'No branch records provided for import', 400);
    }
    const created = [];
    let count = await Branch.count();

    for (const rec of records) {
      const name = rec.name || rec['Branch Name'] || rec['branch_name'] || rec['Branch'];
      const address = rec.address || rec['Address'] || rec['address'] || 'Office Location';
      if (!name || !name.trim()) continue;

      const code = rec.code || rec['Branch Code'] || rec['code'] || `BR-00${count + 1}`;
      count++;
      const city = rec.city || rec['City'] || 'HQ';
      const geofence = rec.geofence_radius || rec['Geofence Radius'] || rec['geofence'] || 500;

      const [branch] = await Branch.findOrCreate({
        where: { name: name.trim() },
        defaults: {
          code,
          address,
          city,
          geofence_radius: geofence,
          status: 'ACTIVE'
        }
      });
      created.push(branch);
    }
    return successResponse(res, `Successfully imported ${created.length} branches`, { count: created.length, created });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
  bulkImportBranches
};
