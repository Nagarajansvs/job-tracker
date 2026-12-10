// An Error that also carries an HTTP status code.
// Usage in a controller:  throw new AppError('Job not found', 404);
// The central errorHandler reads statusCode and sends the response.
//
// Optional extras:
//   errors – per-field problems, e.g. [{ field: 'email', message: 'Email is invalid' }]
//            which the frontend can show next to each form input.
//   code   – a fixed machine-readable string, e.g. 'EMAIL_NOT_VERIFIED',
//            so the frontend can react without parsing the message text.
class AppError extends Error {
  constructor(message, statusCode = 500, { errors, code } = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.code = code;
    this.isOperational = true; // an expected error, safe to show to the user
  }
}

export default AppError;
