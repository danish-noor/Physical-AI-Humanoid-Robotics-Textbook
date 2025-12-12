import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import Button from '../Common/Button';
import ProgressBar from '../Common/ProgressBar';
import { textbookApi } from '../../services/api';
import { formatProgressStep } from '../../utils/formatters';
import styles from './ProgressTracker.module.css';

const ProgressTracker = ({
  textbookId,
  onProgressUpdate,
  onGenerationComplete,
  onCancel,
  onRestart
}) => {
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pollingInterval, setPollingInterval] = useState(null);

  // Fetch progress data
  const fetchProgress = async () => {
    try {
      const data = await textbookApi.getTextbookProgress(textbookId);
      setProgressData(data);

      if (onProgressUpdate) {
        onProgressUpdate(data);
      }

      // If completed, stop polling and notify
      if (data.status === 'completed') {
        if (pollingInterval) {
          clearInterval(pollingInterval);
          setPollingInterval(null);
        }

        if (onGenerationComplete) {
          onGenerationComplete(data);
        }
      } else if (data.status === 'failed') {
        if (pollingInterval) {
          clearInterval(pollingInterval);
          setPollingInterval(null);
        }
      }
    } catch (err) {
      setError(err.message);
      if (pollingInterval) {
        clearInterval(pollingInterval);
        setPollingInterval(null);
      }
    }
  };

  // Start polling for progress updates
  useEffect(() => {
    fetchProgress(); // Initial fetch
    setLoading(false);

    // Set up polling interval (every 5 seconds)
    const interval = setInterval(fetchProgress, 5000);
    setPollingInterval(interval);

    // Cleanup on unmount
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [textbookId]);

  // Handle manual refresh
  const handleRefresh = () => {
    fetchProgress();
  };

  // Handle view textbook
  const handleViewTextbook = async () => {
    try {
      const textbook = await textbookApi.getTextbook(textbookId);
      // In a real app, we might navigate to a textbook view page
      console.log('Textbook details:', textbook);
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return (
      <div className={styles.progressContainer}>
        <div className={styles.loadingIndicator}>
          <div className={styles.spinner}></div>
          <p>Loading progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.progressContainer}>
        <div className={styles.errorContainer}>
          <h3 className={styles.errorTitle}>Error Loading Progress</h3>
          <p className={styles.errorMessage}>{error}</p>
          <div className={styles.errorActions}>
            <Button variant="primary" onClick={handleRefresh}>
              Retry
            </Button>
            {onCancel && (
              <Button variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!progressData) {
    return (
      <div className={styles.progressContainer}>
        <div className={styles.noData}>
          <p>No progress data available.</p>
          <Button variant="primary" onClick={handleRefresh}>
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  const { status, progress_percentage, current_step, estimated_completion } = progressData;

  return (
    <div className={styles.progressContainer}>
      <div className={styles.progressHeader}>
        <h2 className={styles.progressTitle}>Generation Progress</h2>
        <p className={styles.statusText}>
          Status: <span className={clsx(styles.status, styles[status])}>
            {status.replace('_', ' ').toUpperCase()}
          </span>
        </p>
      </div>

      <div className={styles.progressContent}>
        <div className={styles.progressBarSection}>
          <ProgressBar
            percentage={progress_percentage}
            label="Generation Progress"
            showPercentage={true}
            variant={status === 'failed' ? 'danger' : 'primary'}
          />

          <div className={styles.progressDetails}>
            <p className={styles.currentStep}>
              Current Step: <strong>{formatProgressStep(current_step)}</strong>
            </p>
            {estimated_completion && (
              <p className={styles.estimate}>
                Estimated Completion: <strong>{new Date(estimated_completion).toLocaleString()}</strong>
              </p>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="primary" onClick={handleRefresh}>
            Refresh Progress
          </Button>

          {status === 'completed' && (
            <Button variant="success" onClick={handleViewTextbook}>
              View Textbook
            </Button>
          )}

          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}

          {onRestart && (
            <Button variant="primary" onClick={onRestart}>
              Start New Generation
            </Button>
          )}
        </div>

        {status === 'failed' && (
          <div className={styles.failureNotice}>
            <h4 className={styles.failureTitle}>Generation Failed</h4>
            <p className={styles.failureMessage}>
              The textbook generation process encountered an error. Please check your source content
              and parameters, then try again.
            </p>
            <div className={styles.failureActions}>
              {onRestart && (
                <Button variant="primary" onClick={onRestart}>
                  Try Again
                </Button>
              )}
              {onCancel && (
                <Button variant="secondary" onClick={onCancel}>
                  Go Back
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressTracker;