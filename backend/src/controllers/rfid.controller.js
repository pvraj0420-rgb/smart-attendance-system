const { RFIDCard, Employee } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all RFID Cards
 * Endpoint: GET /api/rfid
 */
const getAllCards = async (req, res, next) => {
  try {
    const cards = await RFIDCard.findAll({
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'first_name', 'last_name', 'employee_code', 'email'] }],
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'RFID cards retrieved successfully', cards);
  } catch (error) {
    next(error);
  }
};

/**
 * Register/Assign RFID Card
 * Endpoint: POST /api/rfid
 */
const createCard = async (req, res, next) => {
  try {
    const { employee_id, card_uid, status } = req.body;
    if (!card_uid) return errorResponse(res, 'Card UID is required', 400);

    const existing = await RFIDCard.findOne({ where: { card_uid } });
    if (existing) return errorResponse(res, 'RFID Card UID already exists in system', 400);

    const card = await RFIDCard.create({
      employee_id: employee_id || null,
      card_uid,
      status: status || 'ACTIVE',
      assigned_at: employee_id ? new Date() : null
    });

    if (employee_id) {
      await Employee.update({ rfid_card_number: card_uid }, { where: { id: employee_id } });
    }

    return successResponse(res, 'RFID Card registered successfully', card, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update RFID Card
 * Endpoint: PUT /api/rfid/:id
 */
const updateCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const card = await RFIDCard.findByPk(id);
    if (!card) return errorResponse(res, 'RFID Card not found', 404);

    const { employee_id, card_uid, status } = req.body;
    await card.update({
      employee_id: employee_id !== undefined ? employee_id : card.employee_id,
      card_uid: card_uid || card.card_uid,
      status: status || card.status,
      assigned_at: employee_id ? new Date() : card.assigned_at
    });

    if (employee_id) {
      await Employee.update({ rfid_card_number: card.card_uid }, { where: { id: employee_id } });
    }

    return successResponse(res, 'RFID Card updated successfully', card);
  } catch (error) {
    next(error);
  }
};

/**
 * Change RFID Card Status
 * Endpoint: PUT /api/rfid/:id/status
 */
const updateCardStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const card = await RFIDCard.findByPk(id);
    if (!card) return errorResponse(res, 'RFID Card not found', 404);

    card.status = status || 'ACTIVE';
    await card.save();

    return successResponse(res, `RFID Card status updated to ${card.status}`, card);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete RFID Card
 * Endpoint: DELETE /api/rfid/:id
 */
const deleteCard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const card = await RFIDCard.findByPk(id);
    if (!card) return errorResponse(res, 'RFID Card not found', 404);

    await card.destroy();
    return successResponse(res, 'RFID Card deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCards,
  createCard,
  updateCard,
  updateCardStatus,
  deleteCard
};
