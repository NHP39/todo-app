const mongoose = require('mongoose');

class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function notFoundHandler(req, _res, next) {
  next(new AppError(`Không tìm thấy đường dẫn API: ${req.method} ${req.originalUrl}`, 404));
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ nội bộ';
  let errors = err.errors || undefined;

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Dữ liệu JSON gửi lên không hợp lệ';
  }

  // Mongoose invalid ObjectId
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Giá trị không hợp lệ cho trường ${err.path}`;
  }

  // Mongoose schema validation error
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details.map((d) => d.message).join('. ');
    errors = details;
  }

  // MongoDB duplicate key error
  if (err && err.code === 11000) {
    statusCode = 400;
    message = 'Dữ liệu bị trùng lặp';
  }

  // CORS rejection
  if (err && err.message && err.message.startsWith('CORS:')) {
    statusCode = 403;
    message = err.message;
  }

  // Hide unexpected internal stack traces in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json(response);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};

