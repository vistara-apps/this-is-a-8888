/**
 * Validates a FASTA file
 * @param {File} file - The file to validate
 * @returns {Object} - Validation result with isValid and error properties
 */
export const validateFastaFile = (file) => {
  // Check file extension
  const validExtensions = ['.fasta', '.fa', '.fna', '.ffn', '.faa', '.frn'];
  const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
  
  if (!validExtensions.includes(fileExtension)) {
    return {
      isValid: false,
      error: `Invalid file format. Please upload a file with one of these extensions: ${validExtensions.join(', ')}`
    };
  }
  
  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size exceeds the 10MB limit. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.`
    };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validates FASTA content format
 * @param {string} content - The FASTA file content
 * @returns {Object} - Validation result with isValid and error properties
 */
export const validateFastaContent = (content) => {
  if (!content || typeof content !== 'string') {
    return {
      isValid: false,
      error: 'Invalid FASTA content'
    };
  }
  
  const lines = content.split('\n');
  
  // Check if file starts with '>' (FASTA header)
  if (!lines[0].startsWith('>')) {
    return {
      isValid: false,
      error: 'Invalid FASTA format. File must start with a header line (>)'
    };
  }
  
  // Check if there's sequence data after the header
  if (lines.length < 2) {
    return {
      isValid: false,
      error: 'Invalid FASTA format. No sequence data found'
    };
  }
  
  // Check if sequence contains only valid nucleotide characters
  const sequenceLines = lines.slice(1).join('').replace(/\s/g, '');
  const validNucleotides = /^[ACGTNacgtn]+$/;
  
  if (!validNucleotides.test(sequenceLines)) {
    return {
      isValid: false,
      error: 'Invalid sequence data. FASTA sequence should contain only A, C, G, T, N nucleotides'
    };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validates email format
 * @param {string} email - The email to validate
 * @returns {boolean} - Whether the email is valid
 */
export const validateEmail = (email) => {
  const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
};

/**
 * Validates password strength
 * @param {string} password - The password to validate
 * @returns {Object} - Validation result with isValid, strength, and message properties
 */
export const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return {
      isValid: false,
      strength: 'weak',
      message: 'Password must be at least 8 characters long'
    };
  }
  
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  const strength = 
    (hasUppercase && hasLowercase && hasNumbers && hasSpecialChars) ? 'strong' :
    (hasUppercase && hasLowercase && (hasNumbers || hasSpecialChars)) ? 'medium' :
    'weak';
  
  let message = '';
  switch (strength) {
    case 'weak':
      message = 'Weak password. Consider adding uppercase letters, numbers, and special characters.';
      break;
    case 'medium':
      message = 'Medium strength password. Consider adding more variety for better security.';
      break;
    case 'strong':
      message = 'Strong password!';
      break;
    default:
      message = '';
  }
  
  return {
    isValid: true,
    strength,
    message
  };
};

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

export default {
  validateFastaFile,
  validateFastaContent,
  validateEmail,
  validatePassword,
  sanitizeInput
};

