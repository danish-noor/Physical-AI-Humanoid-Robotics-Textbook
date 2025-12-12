import React, { useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import GeneratorForm from '../components/TextbookGenerator/GeneratorForm';
import ProgressTracker from '../components/TextbookGenerator/ProgressTracker';
import ExportControls from '../components/TextbookGenerator/ExportControls';
import { textbookApi } from '../services/api';
import { handleApiError } from '../services/api';
import styles from './textbook-generator.module.css';

function TextbookGeneratorPage() {
  const [currentStep, setCurrentStep] = useState('form'); // 'form', 'progress', 'export'
  const [textbookData, setTextbookData] = useState(null);
  const [textbookId, setTextbookId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progressData, setProgressData] = useState(null);
  const [notification, setNotification] = useState(null);

  // Handle form submission
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      // Prepare the data for submission
      const textbookRequest = {
        title: formData.title,
        description: formData.description,
        source_content_ids: formData.sourceContent.map(file => file.id || file.name),
        parameters: {
          target_audience: formData.targetAudience,
          difficulty_level: formData.difficultyLevel,
          subject_focus: formData.subjectFocus,
          estimated_length: formData.estimatedLength,
          formatting_preferences: formData.formattingPreferences || {},
          ai_model_preferences: formData.aiModelPreferences || {}
        }
      };

      // Submit the textbook generation request
      const response = await textbookApi.createTextbook(textbookRequest);

      setTextbookData(response);
      setTextbookId(response.id);
      setCurrentStep('progress');

      // Show success notification
      setNotification({
        type: 'success',
        message: `Textbook generation started: ${response.title}`
      });

      // Clear notification after 5 seconds
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      const apiError = handleApiError(error);
      setNotification({
        type: 'error',
        message: `Error creating textbook: ${apiError.message}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle progress updates
  const handleProgressUpdate = (progress) => {
    setProgressData(progress);
  };

  // Handle export completion
  const handleExportComplete = () => {
    setCurrentStep('export');
  };

  // Handle form cancellation
  const handleCancel = () => {
    setCurrentStep('form');
    setTextbookData(null);
    setTextbookId(null);
    setProgressData(null);
  };

  // Handle restart generation
  const handleRestart = () => {
    setCurrentStep('form');
    setTextbookData(null);
    setTextbookId(null);
    setProgressData(null);
  };

  return (
    <Layout
      title="Textbook Generator"
      description="Create AI-powered textbooks from your source materials">
      <main className={styles.generatorPage}>
        {notification && (
          <div className={clsx(styles.notification, styles[notification.type])}>
            {notification.message}
          </div>
        )}

        <div className={styles.generatorContainer}>
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>Textbook Generator</h1>
            <p className={styles.pageSubtitle}>
              Transform your source materials into comprehensive textbooks using AI
            </p>
          </div>

          {currentStep === 'form' && (
            <div className={styles.formSection}>
              <GeneratorForm
                onSubmit={handleFormSubmit}
                onCancel={handleCancel}
              />
            </div>
          )}

          {currentStep === 'progress' && textbookId && (
            <div className={styles.progressSection}>
              <ProgressTracker
                textbookId={textbookId}
                onProgressUpdate={handleProgressUpdate}
                onGenerationComplete={handleExportComplete}
                onCancel={handleCancel}
                onRestart={handleRestart}
              />
            </div>
          )}

          {currentStep === 'export' && textbookId && (
            <div className={styles.exportSection}>
              <ExportControls
                textbookId={textbookId}
                onExportComplete={() => {
                  setNotification({
                    type: 'success',
                    message: 'Export completed successfully!'
                  });
                }}
                onCancel={handleCancel}
                onRestart={handleRestart}
              />
            </div>
          )}
        </div>
      </main>
    </Layout>
  );
}

export default TextbookGeneratorPage;