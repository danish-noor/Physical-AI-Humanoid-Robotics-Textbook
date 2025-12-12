// Formatting utilities for the textbook generation application

// Format file size in human-readable format
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format date in human-readable format
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Format time difference in human-readable format
export const formatTimeDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;

  const diffDays = Math.floor(diffMs / 86400000);
  const diffHrs = Math.floor((diffMs % 86400000) / 3600000);
  const diffMins = Math.round(((diffMs % 86400000) % 3600000) / 60000);

  if (diffDays > 0) {
    return `${diffDays}d ${diffHrs}h ${diffMins}m`;
  } else if (diffHrs > 0) {
    return `${diffHrs}h ${diffMins}m`;
  } else {
    return `${diffMins}m`;
  }
};

// Format number with thousand separators
export const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// Format percentage with 2 decimal places
export const formatPercentage = (value, decimals = 2) => {
  return value.toFixed(decimals) + '%';
};

// Format target audience for display
export const formatTargetAudience = (audience) => {
  const audienceMap = {
    'elementary': 'Elementary School',
    'high_school': 'High School',
    'university': 'University',
    'professional': 'Professional'
  };

  return audienceMap[audience] || audience;
};

// Format difficulty level for display
export const formatDifficultyLevel = (level) => {
  const levelMap = {
    1: 'Beginner',
    2: 'Basic',
    3: 'Intermediate',
    4: 'Advanced',
    5: 'Expert'
  };

  return levelMap[level] || level;
};

// Format textbook status for display
export const formatTextbookStatus = (status) => {
  const statusMap = {
    'draft': 'Draft',
    'generating': 'Generating',
    'completed': 'Completed',
    'failed': 'Failed'
  };

  return statusMap[status] || status;
};

// Format export status for display
export const formatExportStatus = (status) => {
  const statusMap = {
    'pending': 'Pending',
    'processing': 'Processing',
    'completed': 'Completed',
    'failed': 'Failed'
  };

  return statusMap[status] || status;
};

// Format file type for display
export const formatFileType = (contentType) => {
  const typeMap = {
    'application/pdf': 'PDF',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'text/plain': 'TXT',
    'text/html': 'HTML',
    'text/markdown': 'MD'
  };

  return typeMap[contentType] || contentType;
};

// Format estimated time based on page count
export const formatEstimatedTime = (pageCount) => {
  // Estimate 1 minute per page for generation
  const estimatedMinutes = pageCount || 10; // Default to 10 pages if not specified

  if (estimatedMinutes < 60) {
    return `${estimatedMinutes} minutes`;
  } else {
    const hours = Math.floor(estimatedMinutes / 60);
    const minutes = estimatedMinutes % 60;
    return `${hours}h ${minutes}m`;
  }
};

// Format progress step for display
export const formatProgressStep = (step) => {
  if (!step) return 'Initializing';

  const stepMap = {
    'initialize': 'Initializing',
    'content_processing': 'Processing Content',
    'ai_generation': 'AI Generation',
    'formatting': 'Formatting',
    'finalizing': 'Finalizing',
    'completed': 'Completed',
    'uploading': 'Uploading',
    'validating': 'Validating',
    'generating': 'Generating'
  };

  return stepMap[step] || step.charAt(0).toUpperCase() + step.slice(1).replace(/_/g, ' ');
};

// Truncate text with ellipsis
export const truncateText = (text, maxLength) => {
  if (!text) return '';

  if (text.length <= maxLength) {
    return text;
  }

  return text.substr(0, maxLength) + '...';
};

// Sanitize HTML content
export const sanitizeHtml = (html) => {
  if (!html) return '';

  // Basic sanitization to prevent XSS
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
};

// Format JSON for display (pretty print)
export const formatJson = (obj, indent = 2) => {
  try {
    return JSON.stringify(obj, null, indent);
  } catch {
    return obj;
  }
};

// Format boolean values
export const formatBoolean = (value) => {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  return value;
};

// Format array as comma-separated string
export const formatArray = (arr, separator = ', ') => {
  if (!arr) return '';
  if (!Array.isArray(arr)) return arr.toString();
  return arr.join(separator);
};