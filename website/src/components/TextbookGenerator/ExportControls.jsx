import React, { useState } from 'react';
import clsx from 'clsx';
import Button from '../Common/Button';
import ProgressBar from '../Common/ProgressBar';
import { textbookApi } from '../../services/api';
import styles from './ExportControls.module.css';

const ExportControls = ({
  textbookId,
  onExportComplete,
  onCancel,
  onRestart
}) => {
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(null);
  const [exportStatus, setExportStatus] = useState(null);
  const [error, setError] = useState(null);

  // Handle format selection
  const handleFormatChange = (format) => {
    setSelectedFormat(format);
  };

  // Handle export request
  const handleExport = async () => {
    if (!textbookId) {
      setError('No textbook ID provided');
      return;
    }

    setIsExporting(true);
    setError(null);
    setExportProgress(null);
    setExportStatus(null);

    try {
      const response = await textbookApi.exportTextbook(textbookId, selectedFormat);

      // Store export ID for tracking
      const exportId = response.export_id;

      // Update status
      setExportStatus(response);

      // Simulate progress tracking (in real app, this would poll the export status endpoint)
      let progress = 0;
      while (progress < 100) {
        // In a real app, we would poll the export status endpoint
        // For demo purposes, we'll simulate the progress
        progress += 10;
        setExportProgress({ percentage: progress, status: 'processing' });

        // Update UI with progress
        if (progress < 100) {
          await new Promise(resolve => setTimeout(resolve, 500)); // Simulate processing
        }
      }

      // Final status
      setExportStatus({ ...response, status: 'completed' });

      if (onExportComplete) {
        onExportComplete(response);
      }
    } catch (err) {
      setError(err.message || 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  // Handle download
  const handleDownload = async () => {
    if (!exportStatus || !exportStatus.export_id) {
      setError('No export available to download');
      return;
    }

    try {
      await textbookApi.downloadExport(exportStatus.export_id);
    } catch (err) {
      setError('Download failed: ' + err.message);
    }
  };

  // Get available formats
  const availableFormats = ['pdf', 'html', 'epub'];

  return (
    <div className={styles.exportContainer}>
      <div className={styles.exportHeader}>
        <h2 className={styles.exportTitle}>Export Textbook</h2>
        <p className={styles.exportSubtitle}>
          Download your generated textbook in your preferred format
        </p>
      </div>

      <div className={styles.exportContent}>
        <div className={styles.formatSelection}>
          <h3 className={styles.sectionTitle}>Select Format</h3>
          <div className={styles.formatOptions}>
            {availableFormats.map((format) => (
              <div
                key={format}
                className={clsx(
                  styles.formatOption,
                  selectedFormat === format && styles.formatOptionSelected
                )}
                onClick={() => handleFormatChange(format)}
              >
                <input
                  type="radio"
                  id={`format-${format}`}
                  name="format"
                  value={format}
                  checked={selectedFormat === format}
                  onChange={() => handleFormatChange(format)}
                  className={styles.formatRadio}
                />
                <label htmlFor={`format-${format}`} className={styles.formatLabel}>
                  <span className={styles.formatName}>{format.toUpperCase()}</span>
                  <span className={styles.formatDescription}>
                    {format === 'pdf' && 'Portable Document Format - Best for printing'}
                    {format === 'html' && 'Web page format - Best for online viewing'}
                    {format === 'epub' && 'Electronic Publication - Best for e-readers'}
                  </span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className={styles.errorContainer}>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        )}

        {exportProgress && exportProgress.percentage > 0 && (
          <div className={styles.progressSection}>
            <ProgressBar
              percentage={exportProgress.percentage}
              label="Export Progress"
              showPercentage={true}
            />
            <p className={styles.progressStatus}>
              Status: {exportProgress.status}
            </p>
          </div>
        )}

        {exportStatus && exportStatus.status === 'completed' && (
          <div className={styles.downloadSection}>
            <h3 className={styles.sectionTitle}>Download Available</h3>
            <p>Your textbook has been exported successfully!</p>
            <Button variant="primary" onClick={handleDownload}>
              Download {selectedFormat.toUpperCase()} File
            </Button>
          </div>
        )}

        <div className={styles.actionButtons}>
          <Button
            variant="primary"
            onClick={handleExport}
            disabled={isExporting}
            loading={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Textbook'}
          </Button>

          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              Back to Progress
            </Button>
          )}

          {onRestart && (
            <Button variant="secondary" onClick={onRestart}>
              Generate New Textbook
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportControls;