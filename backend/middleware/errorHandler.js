/**
 * Global error handling middleware.
 * Catches all errors thrown in the application and sends a safe response.
 */
const errorHandler = (err, req, res, next) => {
  // Log the full error for debugging (but don't expose to client)
  console.error('ERROR:', err.stack);
  
  // Determine status code
  const statusCode = err.status || 500;
  
  // Send a safe error response to the client
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected error occurred. Please try again later.',
    // Only include error code in development
    ...(process.env.NODE_ENV === 'development' && { 
      error: err.toString(),
      stack: err.stack 
    }),
    // For validation errors, include details
    ...(err.errors && { details: err.errors }),
  });
};

module.exports = { errorHandler };