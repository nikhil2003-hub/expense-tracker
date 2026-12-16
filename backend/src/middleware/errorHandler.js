/**
 * Centralized Error Handling Middleware
 * Provides consistent error responses across the API
 */

/**
 * Custom error class for operational errors
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handle Mongoose validation errors
 * @param {Error} error - Mongoose validation error
 * @returns {AppError}
 */
const handleValidationError = (error) => {
  const messages = Object.values(error.errors).map(err => err.message);
  return new AppError(messages.join(', '), 400);
};

/**
 * Handle Mongoose duplicate key errors
 * @param {Error} error - Mongoose duplicate key error
 * @returns {AppError}
 */
const handleDuplicateKeyError = (error) => {
  const field = Object.keys(error.keyValue)[0];
  const value = error.keyValue[field];
  return new AppError(`${field} '${value}' already exists`, 400);
};

/**
 * Handle Mongoose cast errors (invalid ObjectId)
 * @param {Error} error - Mongoose cast error
 * @returns {AppError}
 */
const handleCastError = (error) => {
  return new AppError(`Invalid ${error.path}: ${error.value}`, 400);
};

/**
 * Handle JWT errors
 * @param {Error} error - JWT error
 * @returns {AppError}
 */
const handleJWTError = () => {
  return new AppError('Invalid token. Please log in again.', 401);
};

/**
 * Handle JWT expired errors
 * @param {Error} error - JWT expired error
 * @returns {AppError}
 */
const handleJWTExpiredError = () => {
  return new AppError('Your token has expired. Please log in again.', 401);
};

/**
 * Send error response in development
 * @param {Error} error - Error object
 * @param {Object} res - Express response object
 */
const sendErrorDev = (error, res) => {
  res.status(error.statusCode).json({
    success: false,
    error: error.message,
    stack: error.stack,
    status: error.status
  });
};

/**
 * Send error response in production
 * @param {Error} error - Error object
 * @param {Object} res - Express response object
 */
const sendErrorProd = (error, res) => {
  // Operational, trusted error: send message to client
  if (error.isOperational) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message
    });

    // Programming or other unknown error: don't leak error details
  } else {
    // Log error for debugging
    console.error('ERROR:', error);

    res.status(500).json({
      success: false,
      error: 'Something went wrong!'
    });
  }
};

/**
 * Global error handling middleware
 * @param {Error} error - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
const errorHandler = (error, req, res, next) => {
  // Default error values
  error.statusCode = error.statusCode || 500;
  error.status = error.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    let err = { ...error };
    err.message = error.message;

    // Handle specific error types
    if (error.name === 'ValidationError') {
      err = handleValidationError(error);
    } else if (error.code === 11000) {
      err = handleDuplicateKeyError(error);
    } else if (error.name === 'CastError') {
      err = handleCastError(error);
    } else if (error.name === 'JsonWebTokenError') {
      err = handleJWTError();
    } else if (error.name === 'TokenExpiredError') {
      err = handleJWTExpiredError();
    }

    sendErrorProd(err, res);
  }
};

/**
 * Async error wrapper to avoid try/catch blocks in controllers
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  catchAsync
};