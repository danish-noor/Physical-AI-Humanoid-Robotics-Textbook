// Validation utilities for the textbook generation application

// Validate textbook title
export const validateTitle = (title) => {
  if (!title || title.trim().length === 0) {
    return 'Title is required';
  }

  if (title.length > 255) {
    return 'Title must be less than 255 characters';
  }

  return null; // Valid
};

// Validate source content files
export const validateSourceContent = (files) => {
  if (!files || files.length === 0) {
    return 'At least one source content file is required';
  }

  // Check file count
  if (files.length > 10) {
    return 'Maximum 10 files allowed';
  }

  // Validate each file
  for (const file of files) {
    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return `File "${file.name}" exceeds 10MB limit`;
    }

    // Check file type
    const allowedTypes = [
      'text/plain',
      'text/markdown',
      'text/html',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      return `File "${file.name}" has unsupported type. Allowed types: PDF, DOC, DOCX, TXT, HTML`;
    }
  }

  return null; // Valid
};

// Validate difficulty level
export const validateDifficultyLevel = (level) => {
  if (level === null || level === undefined) {
    return 'Difficulty level is required';
  }

  if (typeof level !== 'number' || level < 1 || level > 5) {
    return 'Difficulty level must be between 1 and 5';
  }

  return null; // Valid
};

// Validate target audience
export const validateTargetAudience = (audience) => {
  const validAudiences = ['elementary', 'high_school', 'university', 'professional'];

  if (!validAudiences.includes(audience)) {
    return 'Target audience must be one of: elementary, high_school, university, professional';
  }

  return null; // Valid
};

// Validate estimated length
export const validateEstimatedLength = (length) => {
  if (length !== null && length !== undefined) {
    if (typeof length !== 'number' || length < 1 || length > 500) {
      return 'Estimated length must be between 1 and 500 pages';
    }
  }

  return null; // Valid
};

// Validate email format
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }

  return null; // Valid
};

// Validate password strength
export const validatePassword = (password) => {
  if (!password) {
    return 'Password is required';
  }

  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }

  // Check for at least one uppercase, lowercase, and number
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    return 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
  }

  return null; // Valid
};

// Validate file upload
export const validateFileUpload = (file) => {
  if (!file) {
    return 'No file selected';
  }

  // Check file size (10MB limit)
  if (file.size > 10 * 1024 * 1024) {
    return 'File size exceeds 10MB limit';
  }

  // Check file type
  const allowedTypes = [
    'text/plain',
    'text/markdown',
    'text/html',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (!allowedTypes.includes(file.type)) {
    return 'Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, HTML';
  }

  return null; // Valid
};

// Validate textbook generation parameters
export const validateGenerationParameters = (params) => {
  const errors = {};

  if (params.targetAudience) {
    const audienceError = validateTargetAudience(params.targetAudience);
    if (audienceError) errors.targetAudience = audienceError;
  }

  if (params.difficultyLevel !== undefined && params.difficultyLevel !== null) {
    const difficultyError = validateDifficultyLevel(params.difficultyLevel);
    if (difficultyError) errors.difficultyLevel = difficultyError;
  }

  if (params.estimatedLength !== undefined && params.estimatedLength !== null) {
    const lengthError = validateEstimatedLength(params.estimatedLength);
    if (lengthError) errors.estimatedLength = lengthError;
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

// Validate entire textbook generation request
export const validateTextbookGenerationRequest = (request) => {
  const errors = {};

  // Validate title
  const titleError = validateTitle(request.title);
  if (titleError) errors.title = titleError;

  // Validate source content
  if (request.sourceContentIds && request.sourceContentIds.length > 0) {
    const contentError = validateSourceContent(request.sourceContentIds);
    if (contentError) errors.sourceContent = contentError;
  }

  // Validate parameters if provided
  if (request.parameters) {
    const paramErrors = validateGenerationParameters(request.parameters);
    if (paramErrors) errors.parameters = paramErrors;
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

// Validate export format
export const validateExportFormat = (format) => {
  const validFormats = ['pdf', 'html', 'epub'];

  if (!validFormats.includes(format.toLowerCase())) {
    return 'Export format must be one of: PDF, HTML, EPUB';
  }

  return null; // Valid
};

// Validate URL format
export const validateUrl = (url) => {
  try {
    new URL(url);
    return null; // Valid
  } catch {
    return 'Please enter a valid URL';
  }
};