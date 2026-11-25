const fs = require('fs');
const path = require('path');
const { EmployeeDocument, Employee } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all employee documents
 * Endpoint: GET /api/documents
 */
const getAllDocuments = async (req, res, next) => {
  try {
    const employeeId = req.query.employee_id || (req.user?.role === 'employee' ? req.user.employee_id : null);
    const where = {};
    if (employeeId) where.employee_id = employeeId;

    const documents = await EmployeeDocument.findAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'first_name', 'last_name', 'employee_code'] }],
      order: [['created_at', 'DESC']]
    });

    return successResponse(res, 'Documents retrieved successfully', documents);
  } catch (error) {
    next(error);
  }
};

/**
 * Upload/Create document
 * Endpoint: POST /api/documents
 */
const createDocument = async (req, res, next) => {
  try {
    const { employee_id, document_name, document_type, file_path } = req.body;
    const targetEmpId = employee_id || req.user?.employee_id;

    if (!targetEmpId) return errorResponse(res, 'Employee ID is required', 400);
    if (!document_name) return errorResponse(res, 'Document name is required', 400);
    const resolvedPath = req.file ? `/uploads/${req.file.filename}` : file_path;
    if (!resolvedPath) return errorResponse(res, 'File or document file path is required', 400);

    const doc = await EmployeeDocument.create({
      employee_id: targetEmpId,
      document_name,
      document_type: document_type || 'ID_PROOF',
      file_path: resolvedPath
    });

    return successResponse(res, 'Document uploaded successfully', doc, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get document by ID
 * Endpoint: GET /api/documents/:id
 */
const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await EmployeeDocument.findByPk(id, {
      include: [{ model: Employee, as: 'employee' }]
    });
    if (!doc) return errorResponse(res, 'Document not found', 404);

    return successResponse(res, 'Document retrieved successfully', doc);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete document
 * Endpoint: DELETE /api/documents/:id
 */
const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await EmployeeDocument.findByPk(id);
    if (!doc) return errorResponse(res, 'Document not found', 404);

    // Physically remove exclusively owned file if located on local disk
    if (doc.file_path && !doc.file_path.startsWith('http')) {
      const filename = path.basename(doc.file_path);
      const fullPath = path.join(__dirname, '../../uploads', filename);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (fileErr) {
          console.warn('Physical file cleanup notice:', fileErr.message);
        }
      }
    }

    await doc.destroy();
    return successResponse(res, 'Document and associated file deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDocuments,
  createDocument,
  getDocumentById,
  deleteDocument
};
