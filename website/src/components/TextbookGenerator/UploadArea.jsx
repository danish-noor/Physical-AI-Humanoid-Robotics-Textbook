import React, { useCallback, useState } from 'react';
import clsx from 'clsx';
import { useDropzone } from 'react-dropzone';
import Button from '../Common/Button';
import ProgressBar from '../Common/ProgressBar';
import { validateFileUpload } from '../../utils/validators';
import { formatFileSize, formatFileType } from '../../utils/formatters';
import styles from './UploadArea.module.css';

const UploadArea = ({ onFilesUploaded, onUploadProgress, acceptedFiles, setAcceptedFiles }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState([]);

  // Define accepted file types
  const acceptedFileTypes = {
    'text/plain': ['.txt'],
    'text/html': ['.html', '.htm'],
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
  };

  // Handler for dropzone
  const onDrop = useCallback((acceptedFiles, fileRejections) => {
    const newErrors = [];

    // Process rejected files
    if (fileRejections.length > 0) {
      fileRejections.forEach(rejection => {
        const error = rejection.errors[0];
        newErrors.push({
          fileName: rejection.file.name,
          message: error.message
        });
      });
    }

    // Process accepted files
    if (acceptedFiles.length > 0) {
      // Validate each file
      for (const file of acceptedFiles) {
        const validationError = validateFileUpload(file);
        if (validationError) {
          newErrors.push({
            fileName: file.name,
            message: validationError
          });
        }
      }

      if (newErrors.length === 0) {
        // All files are valid, set them
        setAcceptedFiles(prev => [...prev, ...acceptedFiles]);
      }
    }

    setErrors(newErrors);
  }, [setAcceptedFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  // Handle file removal
  const handleRemoveFile = (index) => {
    setAcceptedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!acceptedFiles || acceptedFiles.length === 0) {
      setErrors([{ fileName: 'No files', message: 'Please select files to upload' }]);
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // Simulate upload process
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];

        // Simulate progress
        for (let percent = 0; percent <= 100; percent += 10) {
          await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network delay
          const overallProgress = ((i * 100) + percent) / acceptedFiles.length;
          setProgress(overallProgress);

          if (onUploadProgress) {
            onUploadProgress(overallProgress);
          }
        }
      }

      // Notify parent component of successful upload
      if (onFilesUploaded) {
        onFilesUploaded(acceptedFiles);
      }
    } catch (error) {
      setErrors([{ fileName: 'Upload Error', message: error.message }]);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  // Clear errors after a delay
  React.useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => {
        setErrors([]);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errors]);

  return (
    <div className={styles.uploadContainer}>
      <div
        {...getRootProps()}
        className={clsx(
          styles.uploadArea,
          isDragActive && styles.uploadAreaActive,
          errors.length > 0 && styles.uploadAreaError
        )}
      >
        <input {...getInputProps()} />
        <div className={styles.uploadIcon}>📁</div>
        <p className={styles.uploadText}>
          {isDragActive
            ? 'Drop the files here...'
            : 'Drag & drop source content files here, or click to browse'}
        </p>
        <p className={styles.uploadHint}>
          Accepted formats: PDF, DOC, DOCX, TXT, HTML (Max 10MB each)
        </p>
      </div>

      {errors.length > 0 && (
        <div className={styles.errorContainer}>
          {errors.map((error, index) => (
            <div key={index} className={styles.errorItem}>
              <strong>{error.fileName}:</strong> {error.message}
            </div>
          ))}
        </div>
      )}

      {acceptedFiles && acceptedFiles.length > 0 && (
        <div className={styles.fileList}>
          <h4>Selected Files ({acceptedFiles.length}):</h4>
          {acceptedFiles.map((file, index) => (
            <div key={index} className={styles.fileItem}>
              <div className={styles.fileInfo}>
                <div className={styles.fileIcon}>📄</div>
                <div className={styles.fileDetails}>
                  <div className={styles.fileName}>{file.name}</div>
                  <div className={styles.fileMeta}>
                    {formatFileType(file.type)} • {formatFileSize(file.size)}
                  </div>
                </div>
              </div>
              <Button
                variant="danger"
                size="small"
                onClick={() => handleRemoveFile(index)}
                disabled={uploading}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      {uploading && (
        <div className={styles.progressContainer}>
          <ProgressBar
            percentage={progress}
            label="Uploading..."
            showPercentage={true}
          />
        </div>
      )}

      {acceptedFiles && acceptedFiles.length > 0 && (
        <div className={styles.uploadActions}>
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={uploading}
            loading={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload Files'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setAcceptedFiles([])}
            disabled={uploading}
          >
            Clear All
          </Button>
        </div>
      )}
    </div>
  );
};

export default UploadArea;