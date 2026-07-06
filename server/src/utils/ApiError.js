/**
 * A structured error type so controllers can throw meaningful HTTP errors
 * (`throw new ApiError(404, 'Product not found')`) and one central
 * error-handling middleware can format them consistently.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Wraps an async route/controller function so any thrown error or
 * rejected promise is forwarded to Express's error middleware via
 * next(err), instead of needing a try/catch in every single handler.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { ApiError, asyncHandler };
