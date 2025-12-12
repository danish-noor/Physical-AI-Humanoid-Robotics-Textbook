// API service for textbook generation feature
import axios from 'axios';
import authService from './auth';

// Base URL configuration
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/textbook-generation';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  }
});

// Textbook generation API functions
export const textbookApi = {
  // Create a new textbook generation request
  createTextbook: async (textbookData) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.post('/textbooks', textbookData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating textbook:', error);
      throw error;
    }
  },

  // Get textbook details by ID
  getTextbook: async (textbookId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/textbooks/${textbookId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Get generation progress for a textbook
  getTextbookProgress: async (textbookId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/textbooks/${textbookId}/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching progress for textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Upload source content
  uploadSourceContent: async (file, description = '') => {
    try {
      const token = await authService.getAccessToken();
      const formData = new FormData();
      formData.append('file', file);
      if (description) {
        formData.append('description', description);
      }

      const response = await apiClient.post('/source-content/upload', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          // Optionally, update UI with progress
          console.log(`Upload progress: ${progress}%`);
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading source content:', error);
      throw error;
    }
  },

  // Get source content details
  getSourceContent: async (contentId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/source-content/${contentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching source content ${contentId}:`, error);
      throw error;
    }
  },

  // Export textbook in specified format
  exportTextbook: async (textbookId, format) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.post(
        `/textbooks/${textbookId}/export`,
        { format },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error(`Error starting export for textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Get export status
  getExportStatus: async (exportId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/export/${exportId}/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching export status ${exportId}:`, error);
      throw error;
    }
  },

  // Download exported file
  downloadExport: async (exportId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/export/${exportId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        responseType: 'blob' // Important for file downloads
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `textbook-${exportId}.pdf`); // Default to PDF, could be adjusted based on format
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error(`Error downloading export ${exportId}:`, error);
      throw error;
    }
  },

  // Get textbook progress
  getTextbookProgress: async (textbookId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/textbooks/${textbookId}/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching progress for textbook ${textbookId}:`, error);
      throw error;
    }
  },

  // Get textbook details
  getTextbook: async (textbookId) => {
    try {
      const token = await authService.getAccessToken();
      const response = await apiClient.get(`/textbooks/${textbookId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching textbook ${textbookId}:`, error);
      throw error;
    }
  }
};

// Utility function to handle API errors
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

// Initialize the API client with auth interceptors
authService.setupAxiosInterceptors();

export default apiClient;