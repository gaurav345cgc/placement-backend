const winston = require('winston');

// Create custom format for logs
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` | ${JSON.stringify(meta)}`;
    }
    
    return log;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        logFormat
      )
    }),
    // File transport for errors
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // File transport for all logs
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Helper functions for structured logging
const logRequest = (req, message, level = 'info') => {
  const logData = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id || 'anonymous',
    userRole: req.user?.role || 'anonymous'
  };
  
  logger.log(level, message, logData);
};

const logResponse = (req, res, responseTime, statusCode) => {
  const logData = {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    responseTime: `${responseTime}ms`,
    userId: req.user?.id || 'anonymous',
    userRole: req.user?.role || 'anonymous'
  };
  
  const level = statusCode >= 400 ? 'warn' : 'info';
  logger.log(level, `Response sent`, logData);
};

const logError = (error, req = null, context = '') => {
  const logData = {
    error: error.message,
    stack: error.stack,
    context,
    ...(req && {
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.id || 'anonymous',
      userRole: req.user?.role || 'anonymous'
    })
  };
  
  logger.error(`Error occurred: ${error.message}`, logData);
};

const logDatabase = (operation, table, data = {}, error = null) => {
  const logData = {
    operation,
    table,
    data: Object.keys(data).length > 0 ? data : undefined,
    error: error?.message || undefined
  };
  
  const level = error ? 'error' : 'debug';
  logger.log(level, `Database operation: ${operation} on ${table}`, logData);
};

const logAuth = (action, userId, email, success, details = {}) => {
  const logData = {
    action,
    userId,
    email,
    success,
    details
  };
  
  const level = success ? 'info' : 'warn';
  logger.log(level, `Authentication: ${action}`, logData);
};

module.exports = {
  logger,
  logRequest,
  logResponse,
  logError,
  logDatabase,
  logAuth
}; 