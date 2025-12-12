import React, { useState } from 'react';
import axios from 'axios';

const ExportControls = ({ textbookId }) => {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(null);
  const [exportResult, setExportResult] = useState(null);

  // Mock API base URL - in real implementation, this would come from config
  const API_BASE_URL = 'http://localhost:8000/api/textbook-generation';

  const handleExport = async (e) => {
    e.preventDefault();
    setIsExporting(true);
    setExportProgress(null);
    setExportResult(null);

    try {
      // Start export
      const response = await axios.post(
        `${API_BASE_URL}/textbooks/${textbookId}/export`,
        { format: exportFormat }
      );

      const { export_id } = response.data;

      // Poll for export completion
      await pollForExportCompletion(export_id);
    } catch (error) {
      console.error('Error exporting textbook:', error);
      alert('Error exporting textbook: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const pollForExportCompletion = async (exportId) => {
    const maxAttempts = 30; // 5 minutes with 10s intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await axios.get(`${API_BASE_URL}/export/${exportId}/status`);
        const { status, progress_percentage, current_step, result_path, error_message } = response.data;

        setExportProgress({
          status,
          progress_percentage,
          current_step
        });

        if (status === 'completed') {
          setExportResult({
            status: 'completed',
            result_path
          });

          // Open download link automatically
          window.open(`${API_BASE_URL}/export/${exportId}/download`, '_blank');
          break;
        } else if (status === 'failed') {
          throw new Error(error_message || 'Export failed');
        }

        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
        attempts++;
      } catch (error) {
        console.error('Error polling for export completion:', error);
        throw error;
      }
    }

    if (attempts >= maxAttempts) {
      throw new Error('Export timed out');
    }
  };

  return (
    <div className="export-controls">
      <h3>Export Textbook</h3>

      <form onSubmit={handleExport}>
        <div className="form-group">
          <label htmlFor="exportFormat">Export Format:</label>
          <select
            id="exportFormat"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            disabled={isExporting}
          >
            <option value="pdf">PDF</option>
            <option value="html">HTML</option>
            <option value="epub">EPUB</option>
          </select>
        </div>

        <button type="submit" disabled={isExporting}>
          {isExporting ? 'Exporting...' : 'Export Textbook'}
        </button>
      </form>

      {exportProgress && (
        <div className="export-progress">
          <h4>Export Progress</h4>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${exportProgress.progress_percentage}%` }}
            ></div>
          </div>
          <p>Status: {exportProgress.current_step}</p>
        </div>
      )}

      {exportResult && exportResult.status === 'completed' && (
        <div className="export-result">
          <h4>Export Completed</h4>
          <p>File has been downloaded to your device.</p>
        </div>
      )}
    </div>
  );
};

export default ExportControls;