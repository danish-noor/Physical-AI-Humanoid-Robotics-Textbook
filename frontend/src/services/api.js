// API service for textbook generation feature

// Base URL configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/textbook-generation';

// Create a base configuration for axios or fetch
const apiConfig = {
  headers: {
    'Content-Type': 'application/json',
    // In a real implementation, you would include auth tokens here
    // 'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
};

// Textbook generation API functions
export const textbookApi = {
  // Create a new textbook generation request
  createTextbook: async (textbookData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/textbooks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(textbookData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create textbook');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating textbook:', error);
      throw error;
    }
  },

  // Get textbook details by ID
  getTextbook: async (textbookId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/textbooks/${textbookId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch textbook');
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Get generation progress for a textbook
  getTextbookProgress: async (textbookId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/textbooks/${textbookId}/progress`);

      if (!response.ok) {
        throw new Error('Failed to fetch progress');
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching progress for textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Upload source content
  uploadSourceContent: async (file, description = '') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (description) {
        formData.append('description', description);
      }

      const response = await fetch(`${API_BASE_URL}/source-content/upload`, {
        method: 'POST',
        body: formData, // Note: No Content-Type header when using FormData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to upload content');
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading source content:', error);
      throw error;
    }
  },

  // Get source content details
  getSourceContent: async (contentId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/source-content/${contentId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch source content');
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching source content ${contentId}:`, error);
      throw error;
    }
  },

  // Export textbook in specified format
  exportTextbook: async (textbookId, format) => {
    try {
      const response = await fetch(`${API_BASE_URL}/textbooks/${textbookId}/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ format }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to start export');
      }

      return await response.json();
    } catch (error) {
      console.error(`Error starting export for textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Get export status
  getExportStatus: async (exportId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/export/${exportId}/status`);

      if (!response.ok) {
        throw new Error('Failed to fetch export status');
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching export status ${exportId}:`, error);
      throw error;
    }
  },

  // Download exported file
  downloadExport: async (exportId) => {
    try {
      // For download, we'll return the URL to be used with window.open or similar
      return `${API_BASE_URL}/export/${exportId}/download`;
    } catch (error) {
      console.error(`Error getting download URL for export ${exportId}:`, error);
      throw error;
    }
  }
};

// Utility function to handle authentication (placeholder)
export const authUtils = {
  // In a real implementation, these would handle JWT tokens
  setAuthToken: (token) => {
    if (token) {
      localStorage.setItem('textbook_gen_token', token);
    } else {
      localStorage.removeItem('textbook_gen_token');
    }
  },

  getAuthToken: () => {
    return localStorage.getItem('textbook_gen_token');
  },

  removeAuthToken: () => {
    localStorage.removeItem('textbook_gen_token');
  }
};

// Error handling utility
export const handleApiError = (error) => {
  console.error('API Error:', error);

  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data.detail || `Server Error: ${error.response.status}`,
      status: error.response.status
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network Error: Unable to reach the server',
      status: null
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: null
    };
  }
};