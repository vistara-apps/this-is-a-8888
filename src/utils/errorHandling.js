/**
 * Custom error class for application-specific errors
 */
export class AppError extends Error {
  constructor(message, code, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Custom error class for validation errors
 */
export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

/**
 * Custom error class for authentication errors
 */
export class AuthError extends AppError {
  constructor(message, details = null) {
    super(message, 'AUTH_ERROR', details);
    this.name = 'AuthError';
  }
}

/**
 * Custom error class for payment errors
 */
export class PaymentError extends AppError {
  constructor(message, details = null) {
    super(message, 'PAYMENT_ERROR', details);
    this.name = 'PaymentError';
  }
}

/**
 * Custom error class for API errors
 */
export class ApiError extends AppError {
  constructor(message, status, details = null) {
    super(message, 'API_ERROR', details);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Handles errors and returns user-friendly error messages
 * @param {Error} error - The error to handle
 * @returns {Object} - Object with error message and code
 */
export const handleError = (error) => {
  console.error('Error occurred:', error);
  
  // Handle specific error types
  if (error instanceof ValidationError) {
    return {
      message: error.message,
      code: error.code,
      details: error.details
    };
  }
  
  if (error instanceof AuthError) {
    return {
      message: error.message,
      code: error.code,
      details: error.details
    };
  }
  
  if (error instanceof PaymentError) {
    return {
      message: error.message,
      code: error.code,
      details: error.details
    };
  }
  
  if (error instanceof ApiError) {
    return {
      message: error.message,
      code: error.code,
      status: error.status,
      details: error.details
    };
  }
  
  // Handle Supabase errors
  if (error.code && error.code.startsWith('PGRST')) {
    return {
      message: 'Database error occurred',
      code: 'DATABASE_ERROR',
      details: error.message
    };
  }
  
  // Handle network errors
  if (error.message === 'Network Error' || error.name === 'NetworkError') {
    return {
      message: 'Network connection error. Please check your internet connection and try again.',
      code: 'NETWORK_ERROR'
    };
  }
  
  // Handle file errors
  if (error.name === 'NotReadableError') {
    return {
      message: 'Could not read the file. The file might be corrupted or inaccessible.',
      code: 'FILE_ERROR'
    };
  }
  
  // Handle OpenAI API errors
  if (error.message && error.message.includes('OpenAI')) {
    return {
      message: 'AI analysis service is currently unavailable. Please try again later.',
      code: 'AI_SERVICE_ERROR',
      details: error.message
    };
  }
  
  // Default error handling
  return {
    message: error.message || 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR'
  };
};

/**
 * Logs errors to the console and potentially to a monitoring service
 * @param {Error} error - The error to log
 * @param {Object} context - Additional context information
 */
export const logError = (error, context = {}) => {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    message: error.message,
    stack: error.stack,
    code: error.code,
    name: error.name,
    ...context
  };
  
  console.error('Error logged:', errorInfo);
  
  // Here you would typically send the error to a monitoring service
  // like Sentry, LogRocket, etc.
  // Example: Sentry.captureException(error, { extra: context });
};

/**
 * Creates a user-friendly error message based on error code
 * @param {string} code - The error code
 * @returns {string} - User-friendly error message
 */
export const getUserFriendlyErrorMessage = (code) => {
  const errorMessages = {
    'VALIDATION_ERROR': 'Please check your input and try again.',
    'AUTH_ERROR': 'Authentication error. Please sign in again.',
    'PAYMENT_ERROR': 'Payment processing failed. Please try again or use a different payment method.',
    'API_ERROR': 'Service temporarily unavailable. Please try again later.',
    'DATABASE_ERROR': 'Data access error. Please try again later.',
    'NETWORK_ERROR': 'Network connection error. Please check your internet connection.',
    'FILE_ERROR': 'File processing error. Please check your file and try again.',
    'AI_SERVICE_ERROR': 'AI analysis service is temporarily unavailable. Please try again later.',
    'UNKNOWN_ERROR': 'An unexpected error occurred. Please try again later.'
  };
  
  return errorMessages[code] || 'An error occurred. Please try again.';
};

export default {
  AppError,
  ValidationError,
  AuthError,
  PaymentError,
  ApiError,
  handleError,
  logError,
  getUserFriendlyErrorMessage
};

