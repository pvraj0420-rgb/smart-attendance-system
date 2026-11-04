const QRCode = require('qrcode');
const { QRToken, Branch } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');
const crypto = require('crypto');

/**
 * Generate a dynamic QR Code Token with auto-expiry
 * Endpoint: POST /api/qr/generate
 */
const generateQR = async (req, res, next) => {
  try {
    let branchId = req.body.branch_id;
    if (!branchId) {
      const b = await Branch.findOne({ where: { status: 'ACTIVE' } });
      if (!b) return errorResponse(res, 'No active branch configured', 400);
      branchId = b.id;
    }
    const expiryMinutes = req.body.expiry_minutes || 5;

    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    const qrToken = await QRToken.create({
      branch_id: branchId,
      token,
      expires_at: expiresAt,
      status: 'ACTIVE'
    });

    const qrPayload = JSON.stringify({
      token,
      branchId,
      expiresAt: expiresAt.toISOString(),
      type: 'SMART_ATTENDANCE_QR'
    });

    const qrImage = await QRCode.toDataURL(qrPayload);

    return successResponse(res, 'QR Code token generated successfully', {
      qr_token: token,
      qr_image: qrImage,
      branch_id: branchId,
      expires_at: expiresAt
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get active QR Tokens (Auto-provisions daily office QR if none active)
 * Endpoint: GET /api/qr/active
 */
const getActiveQR = async (req, res, next) => {
  try {
    let branchId = req.query.branch_id;
    if (!branchId) {
      const defaultBranch = await Branch.findOne({ where: { status: 'ACTIVE' } });
      if (defaultBranch) branchId = defaultBranch.id;
    }

    const where = { status: 'ACTIVE' };
    if (branchId) where.branch_id = branchId;

    let tokens = await QRToken.findAll({
      where,
      include: [{ model: Branch, as: 'branch' }],
      order: [['created_at', 'DESC']]
    });

    const now = new Date();
    const validTokens = tokens.filter(t => new Date(t.expires_at) > now);

    // Auto-provision if no valid active tokens exist today
    if (validTokens.length === 0) {
      const activeBranch = branchId
        ? await Branch.findByPk(branchId)
        : await Branch.findOne({ where: { status: 'ACTIVE' } });
      const targetBranchId = activeBranch ? activeBranch.id : 1;
      const tokenStr = `OFFICE-${targetBranchId}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // Valid 24 hours

      const newQR = await QRToken.create({
        branch_id: targetBranchId,
        token: tokenStr,
        expires_at: expiresAt,
        status: 'ACTIVE'
      });

      const reloaded = await QRToken.findByPk(newQR.id, {
        include: [{ model: Branch, as: 'branch' }]
      });
      tokens = [reloaded];
    } else {
      tokens = validTokens;
    }

    // Attach data URL qr_image to each token for instant client rendering
    const tokenDtos = await Promise.all(
      tokens.map(async (t) => {
        const plain = t.toJSON();
        try {
          plain.qr_image = await QRCode.toDataURL(t.token, {
            width: 260,
            margin: 2,
            color: { dark: '#082b40', light: '#ffffff' }
          });
        } catch (e) {
          plain.qr_image = null;
        }
        return plain;
      })
    );

    return successResponse(res, 'Active QR Tokens retrieved', tokenDtos);
  } catch (error) {
    next(error);
  }
};

/**
 * Verify QR Token
 * Endpoint: POST /api/qr/verify
 */
const verifyQRToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return errorResponse(res, 'Token is required', 400);

    const record = await QRToken.findOne({ where: { token, status: 'ACTIVE' } });
    if (!record || new Date(record.expires_at) < new Date()) {
      return errorResponse(res, 'QR token is expired or invalid', 400);
    }

    return successResponse(res, 'QR token is valid', { valid: true, branch_id: record.branch_id });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete QR Token
 * Endpoint: DELETE /api/qr/:id
 */
const deleteQR = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await QRToken.findByPk(id);
    if (!record) return errorResponse(res, 'QR Token not found', 404);

    await record.destroy();
    return successResponse(res, 'QR Token deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateQR,
  getActiveQR,
  verifyQRToken,
  deleteQR
};
