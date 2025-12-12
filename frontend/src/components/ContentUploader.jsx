import React, { useState } from 'react';
import axios from 'axios';

const ContentUploader = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState(null);

  // Mock API base URL - in real implementation, this would come from config
  const API_BASE_URL = 'http://localhost:8000/api/textbook-generation';

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (description) {
        formData.append('description', description);
      }

      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await axios.post(`${API_BASE_URL}/source-content/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });

      clearInterval(interval);
      setUploadProgress(100);

      setUploadResult(response.data);
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setError(error.response?.data?.detail || error.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="content-uploader">
      <h3>Upload Source Content</h3>

      <form onSubmit={handleUpload}>
        <div className="form-group">
          <label htmlFor="file">Select File:</label>
          <input
            type="file"
            id="file"
            onChange={handleFileChange}
            accept=".txt,.pdf,.doc,.docx,.html"
            disabled={isUploading}
          />
          <small>Supported formats: TXT, PDF, DOC, DOCX, HTML</small>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optional):</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isUploading}
            placeholder="Brief description of the content"
          />
        </div>

        <button type="submit" disabled={isUploading}>
          {isUploading ? 'Uploading...' : 'Upload File'}
        </button>
      </form>

      {uploadProgress > 0 && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p>Upload Progress: {uploadProgress}%</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>Error: {error}</p>
        </div>
      )}

      {uploadResult && (
        <div className="upload-result">
          <h4>Upload Successful!</h4>
          <p><strong>File:</strong> {uploadResult.filename}</p>
          <p><strong>Type:</strong> {uploadResult.content_type}</p>
          <p><strong>Content Length:</strong> {uploadResult.content_text ? uploadResult.content_text.length : 'N/A'} characters</p>
        </div>
      )}
    </div>
  );
};

export default ContentUploader;