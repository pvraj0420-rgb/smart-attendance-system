const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smart_attendance_secret_jwt_key_2026');
    req.user = decoded;
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired token.', 401);
  }
};

const optionalToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smart_attendance_secret_jwt_key_2026');
      req.user = decoded;
    } catch (err) {
      // Ignore token failure for public/optional requests
    }
  }
  next();
};

verifyToken.authenticateToken = verifyToken;
verifyToken.verifyToken = verifyToken;
verifyToken.optionalToken = optionalToken;
module.exports = verifyToken;

