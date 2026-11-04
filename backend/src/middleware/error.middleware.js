const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler]:', err);
  const status = err.statusCode || err.status || 500;
  const message = err.message || (typeof err === 'string' ? err : 'Internal Server Error');
  return errorResponse(res, message, status);
};

module.exports = errorHandler;
