const { logRequest, logResponse, logError } = require('../utils/logger');

/**
 * Request logging middleware
 */
const requestLogger = (req, res, next) => {
  // Add request timestamp
  req.startTime = Date.now();
  
  // Log incoming request
  logRequest(req, 'Incoming request');
  
  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const responseTime = Date.now() - req.startTime;
    const statusCode = res.statusCode;
    
    // Log response
    logResponse(req, res, responseTime, statusCode);
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

/**
 * Error logging middleware
 */
const errorLogger = (error, req, res, next) => {
  logError(error, req, 'Request processing error');
  next(error);
};

/**
 * Performance monitoring middleware
 */
const performanceLogger = (req, res, next) => {
  const start = process.hrtime();
  
  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(start);
    const duration = seconds * 1000 + nanoseconds / 1000000; // Convert to milliseconds
    
    if (duration > 1000) { // Log slow requests (>1 second)
      logRequest(req, `Slow request detected: ${duration.toFixed(2)}ms`, 'warn');
    }
  });
  
  next();
};

module.exports = {
  requestLogger,
  errorLogger,
  performanceLogger
}; 