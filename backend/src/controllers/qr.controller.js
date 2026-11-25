const QRCode = require('qrcode');
const { Op } = require('sequelize');
const { QRToken, Branch } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');
const crypto = require('crypto');

/**
 * Generate a dynamic QR Code Token with strict 10-minute validity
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

    const now = new Date();
    // Exactly 10 minutes validity
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);

    // Rotate/expire previous active tokens for this branch
    await QRToken.update(
      { status: 'EXPIRED' },
      { where: { branch_id: branchId, status: 'ACTIVE' } }
    );

    const token = `OFFICE-${branchId}-${now.getTime().toString(36).toUpperCase()}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const qrToken = await QRToken.create({
      branch_id: branchId,
      token,
      expires_at: expiresAt,
      status: 'ACTIVE'
    });

    const branch = await Branch.findByPk(branchId);

    // Generate real, high-resolution QR image data URL encoding the exact token string
    const qrImage = await QRCode.toDataURL(token, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#082b40', light: '#ffffff' }
    });

    return successResponse(res, 'QR Code token generated successfully with 10-minute validity', {
      qr_token: token,
      token,
      qr_image: qrImage,
      branch_id: branchId,
      branch_name: branch ? branch.name : 'Main Office',
      generated_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      validity_seconds: 600
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get active QR Tokens (Auto-provisions fresh 10-minute QR if none active)
 * Endpoint: GET /api/qr/active
 */
const getActiveQR = async (req, res, next) => {
  try {
    let branchId = req.query.branch_id;
    if (!branchId) {
      const defaultBranch = await Branch.findOne({ where: { status: 'ACTIVE' } });
      if (defaultBranch) branchId = defaultBranch.id;
    }

    const now = new Date();

    // Invalidate any tokens that have passed their expiration timestamp
    await QRToken.update(
      { status: 'EXPIRED' },
      {
        where: {
          status: 'ACTIVE',
          expires_at: { [Op.lte]: now }
        }
      }
    );

    const where = {
      status: 'ACTIVE',
      expires_at: { [Op.gt]: now }
    };
    if (branchId) where.branch_id = branchId;

    let tokens = await QRToken.findAll({
      where,
      include: [{ model: Branch, as: 'branch' }],
      order: [['created_at', 'DESC']]
    });

    // Auto-provision a fresh 10-minute token if none active
    if (tokens.length === 0) {
      const activeBranch = branchId
        ? await Branch.findByPk(branchId)
        : await Branch.findOne({ where: { status: 'ACTIVE' } });
      const targetBranchId = activeBranch ? activeBranch.id : 1;
      const tokenStr = `OFFICE-${targetBranchId}-${now.getTime().toString(36).toUpperCase()}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // Exactly 10 minutes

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
    }

    // Attach high-res data URL qr_image to each token for instant client rendering
    const tokenDtos = await Promise.all(
      tokens.map(async (t) => {
        const plain = t.toJSON();
        try {
          plain.qr_image = await QRCode.toDataURL(t.token, {
            width: 320,
            margin: 2,
            errorCorrectionLevel: 'H',
            color: { dark: '#082b40', light: '#ffffff' }
          });
        } catch (e) {
          plain.qr_image = null;
        }
        plain.generated_at = t.created_at;
        plain.expires_at = t.expires_at;
        plain.validity_seconds = Math.max(0, Math.round((new Date(t.expires_at) - now) / 1000));
        return plain;
      })
    );

    return successResponse(res, 'Active QR Tokens retrieved', tokenDtos);
  } catch (error) {
    next(error);
  }
};

/**
 * Verify QR Token (Server-side 10-minute expiration enforcement)
 * Endpoint: POST /api/qr/verify
 */
const verifyQRToken = async (req, res, next) => {
  try {
    let { token } = req.body;
    if (!token) return errorResponse(res, 'Token is required', 400);

    // Support JSON-parsed token payload if passed
    try {
      const parsed = JSON.parse(token);
      if (parsed.token) token = parsed.token;
    } catch (e) {}

    const now = new Date();
    const record = await QRToken.findOne({ where: { token, status: 'ACTIVE' } });
    if (!record || new Date(record.expires_at) <= now) {
      if (record) {
        record.status = 'EXPIRED';
        await record.save();
      }
      return errorResponse(res, 'QR token has expired or is invalid. Please scan an active 10-minute QR code.', 400);
    }

    return successResponse(res, 'QR token is valid', {
      valid: true,
      branch_id: record.branch_id,
      expires_at: record.expires_at,
      remaining_seconds: Math.max(0, Math.round((new Date(record.expires_at) - now) / 1000))
    });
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
