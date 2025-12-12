// Storage service for managing frontend state and temporary data
class StorageService {
  constructor() {
    this.storage = window.localStorage;
  }

  // Store textbook generation request data
  storeTextbookRequest(requestId, request) {
    try {
      const key = `textbook_request_${requestId}`;
      this.storage.setItem(key, JSON.stringify({
        ...request,
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error storing textbook request:', error);
      throw error;
    }
  }

  // Retrieve textbook generation request data
  getTextbookRequest(requestId) {
    try {
      const key = `textbook_request_${requestId}`;
      const stored = this.storage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch (error) {
      console.error('Error retrieving textbook request:', error);
      return null;
    }
  }

  // Remove textbook generation request data
  removeTextbookRequest(requestId) {
    try {
      const key = `textbook_request_${requestId}`;
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Error removing textbook request:', error);
      throw error;
    }
  }

  // Store all textbook requests for a user
  storeUserTextbookRequests(userId, requests) {
    try {
      const key = `user_textbook_requests_${userId}`;
      this.storage.setItem(key, JSON.stringify({
        requests,
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error storing user textbook requests:', error);
      throw error;
    }
  }

  // Retrieve all textbook requests for a user
  getUserTextbookRequests(userId) {
    try {
      const key = `user_textbook_requests_${userId}`;
      const stored = this.storage.getItem(key);
      if (stored) {
        return JSON.parse(stored).requests || {};
      }
      return {};
    } catch (error) {
      console.error('Error retrieving user textbook requests:', error);
      return {};
    }
  }

  // Store file upload data
  storeFileUpload(uploadId, upload) {
    try {
      const key = `file_upload_${uploadId}`;
      this.storage.setItem(key, JSON.stringify({
        ...upload,
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error storing file upload:', error);
      throw error;
    }
  }

  // Retrieve file upload data
  getFileUpload(uploadId) {
    try {
      const key = `file_upload_${uploadId}`;
      const stored = this.storage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch (error) {
      console.error('Error retrieving file upload:', error);
      return null;
    }
  }

  // Remove file upload data
  removeFileUpload(uploadId) {
    try {
      const key = `file_upload_${uploadId}`;
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Error removing file upload:', error);
      throw error;
    }
  }

  // Store export request data
  storeExportRequest(exportId, request) {
    try {
      const key = `export_request_${exportId}`;
      this.storage.setItem(key, JSON.stringify({
        ...request,
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error storing export request:', error);
      throw error;
    }
  }

  // Retrieve export request data
  getExportRequest(exportId) {
    try {
      const key = `export_request_${exportId}`;
      const stored = this.storage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch (error) {
      console.error('Error retrieving export request:', error);
      return null;
    }
  }

  // Remove export request data
  removeExportRequest(exportId) {
    try {
      const key = `export_request_${exportId}`;
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Error removing export request:', error);
      throw error;
    }
  }

  // Store temporary form data (for recovery if user refreshes page)
  storeTemporaryFormData(key, data) {
    try {
      const storageKey = `temp_form_data_${key}`;
      this.storage.setItem(storageKey, JSON.stringify({
        ...data,
        createdAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error storing temporary form data:', error);
      throw error;
    }
  }

  // Retrieve temporary form data
  getTemporaryFormData(key) {
    try {
      const storageKey = `temp_form_data_${key}`;
      const stored = this.storage.getItem(storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
      return null;
    } catch (error) {
      console.error('Error retrieving temporary form data:', error);
      return null;
    }
  }

  // Remove temporary form data
  removeTemporaryFormData(key) {
    try {
      const storageKey = `temp_form_data_${key}`;
      this.storage.removeItem(storageKey);
    } catch (error) {
      console.error('Error removing temporary form data:', error);
      throw error;
    }
  }

  // Clear all stored data for a user (logout)
  clearUserData(userId) {
    try {
      // Get all keys that start with the user prefix
      const keysToRemove = [];
      for (let i = 0; i < this.storage.length; i++) {
        const key = this.storage.key(i);
        if (key && (key.includes(`user_textbook_requests_${userId}`) ||
                   key.includes('textbook_request_') ||
                   key.includes('file_upload_') ||
                   key.includes('export_request_'))) {
          keysToRemove.push(key);
        }
      }

      // Remove all matching keys
      keysToRemove.forEach(key => this.storage.removeItem(key));
    } catch (error) {
      console.error('Error clearing user data:', error);
      throw error;
    }
  }

  // Get storage usage information
  getStorageInfo() {
    try {
      const keys = [];
      let totalSize = 0;

      for (let i = 0; i < this.storage.length; i++) {
        const key = this.storage.key(i);
        if (key) {
          keys.push(key);
          const value = this.storage.getItem(key);
          totalSize += key.length + value.length;
        }
      }

      return {
        keys: keys,
        totalSize: totalSize,
        totalSizeKB: Math.round(totalSize / 1024)
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { keys: [], totalSize: 0, totalSizeKB: 0 };
    }
  }
}

// Create singleton instance
const storageService = new StorageService();

export default storageService;