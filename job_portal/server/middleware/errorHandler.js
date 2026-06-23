// middleware/errorHandler.js

// Custom error-handling middleware
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  // Default to 500 Internal Server Error
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong!',
    stack: process.env.NODE_ENV === 'production' ? '🍰' : err.stack
  });
};

module.exports = errorHandler;
