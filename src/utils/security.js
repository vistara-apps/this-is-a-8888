/**
 * Security utilities for the application
 */

/**
 * Sanitizes user input to prevent XSS attacks
 * @param {string} input - The input to sanitize
 * @returns {string} - The sanitized input
 */
export const sanitizeInput = (input) => {
  if (!input) return '';
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Generates a secure random token
 * @param {number} length - Length of the token
 * @returns {string} - Random token
 */
export const generateRandomToken = (length = 32) => {
  const array = new Uint8Array(length);
  window.crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Implements a simple rate limiter
 * @param {string} key - Key to identify the rate limit
 * @param {number} limit - Maximum number of requests
 * @param {number} timeWindow - Time window in milliseconds
 * @returns {boolean} - Whether the request is allowed
 */
export const rateLimiter = (() => {
  const requests = {};
  
  return (key, limit = 10, timeWindow = 60000) => {
    const now = Date.now();
    
    // Initialize request tracking for this key if it doesn't exist
    if (!requests[key]) {
      requests[key] = [];
    }
    
    // Filter out requests outside the time window
    requests[key] = requests[key].filter(timestamp => now - timestamp < timeWindow);
    
    // Check if we've hit the limit
    if (requests[key].length >= limit) {
      return false;
    }
    
    // Add the current request
    requests[key].push(now);
    return true;
  };
})();

/**
 * Validates a CSRF token
 * @param {string} token - The token to validate
 * @param {string} storedToken - The stored token to compare against
 * @returns {boolean} - Whether the token is valid
 */
export const validateCsrfToken = (token, storedToken) => {
  if (!token || !storedToken) return false;
  return token === storedToken;
};

/**
 * Generates a CSRF token and stores it in session storage
 * @returns {string} - The generated token
 */
export const generateCsrfToken = () => {
  const token = generateRandomToken();
  sessionStorage.setItem('csrfToken', token);
  return token;
};

/**
 * Gets the stored CSRF token
 * @returns {string|null} - The stored token or null if not found
 */
export const getCsrfToken = () => {
  return sessionStorage.getItem('csrfToken');
};

/**
 * Checks if the current origin matches the expected origin
 * @param {string} expectedOrigin - The expected origin
 * @returns {boolean} - Whether the origins match
 */
export const validateOrigin = (expectedOrigin) => {
  return window.location.origin === expectedOrigin;
};

/**
 * Implements Content Security Policy headers in a meta tag
 * @returns {string} - CSP meta tag
 */
export const generateCspMeta = () => {
  const csp = [
    "default-src 'self'",
    "script-src 'self' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "img-src 'self' data: https:",
    "connect-src 'self' https://api.openai.com https://openrouter.ai https://*.supabase.co",
    "font-src 'self' https://cdn.jsdelivr.net",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "block-all-mixed-content",
    "upgrade-insecure-requests"
  ].join('; ');
  
  return `<meta http-equiv="Content-Security-Policy" content="${csp}">`;
};

/**
 * Checks if a password meets security requirements
 * @param {string} password - The password to check
 * @returns {Object} - Validation result with isValid and message properties
 */
export const validatePasswordSecurity = (password) => {
  if (!password || password.length < 8) {
    return {
      isValid: false,
      message: 'Password must be at least 8 characters long'
    };
  }
  
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  if (!hasUppercase || !hasLowercase || !hasNumbers || !hasSpecialChars) {
    return {
      isValid: false,
      message: 'Password must include uppercase and lowercase letters, numbers, and special characters'
    };
  }
  
  return {
    isValid: true,
    message: 'Password meets security requirements'
  };
};

export default {
  sanitizeInput,
  generateRandomToken,
  rateLimiter,
  validateCsrfToken,
  generateCsrfToken,
  getCsrfToken,
  validateOrigin,
  generateCspMeta,
  validatePasswordSecurity
};

