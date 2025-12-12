import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import clsx from 'clsx';
import Input from '../Common/Input';
import Button from '../Common/Button';
import UploadArea from './UploadArea';
import { validateTextbookGenerationRequest } from '../../utils/validators';
import styles from './GeneratorForm.module.css';

const GeneratorForm = ({ onSubmit, onCancel }) => {
  const [acceptedFiles, setAcceptedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty, isValid }
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      targetAudience: 'university',
      difficultyLevel: 3,
      subjectFocus: '',
      estimatedLength: 50
    }
  });

  // Watch form values for conditional rendering
  const targetAudience = watch('targetAudience');
  const difficultyLevel = watch('difficultyLevel');

  // Handle form submission
  const onFormSubmit = async (formData) => {
    setIsSubmitting(true);
    setFormErrors({});

    try {
      // Validate the entire request
      const validationErrors = validateTextbookGenerationRequest({
        ...formData,
        sourceContentIds: acceptedFiles.map(file => file.id || file.name)
      });

      if (validationErrors) {
        setFormErrors(validationErrors);
        return;
      }

      // Submit the form with files and data
      await onSubmit({
        ...formData,
        sourceContent: acceptedFiles
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormErrors({ submit: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle file uploads
  const handleFilesUploaded = (files) => {
    // Add IDs to files if they don't have them
    const filesWithIds = files.map(file => ({
      ...file,
      id: file.id || `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }));

    setAcceptedFiles(prev => [...prev, ...filesWithIds]);
  };

  // Handle upload progress
  const handleUploadProgress = (progress) => {
    setUploadProgress(progress);
  };

  // Render difficulty level description
  const getDifficultyDescription = (level) => {
    const descriptions = {
      1: 'Beginner - Basic concepts, simple language',
      2: 'Basic - Fundamental concepts with some detail',
      3: 'Intermediate - Comprehensive coverage with examples',
      4: 'Advanced - In-depth analysis and complex topics',
      5: 'Expert - Specialized knowledge and research-level content'
    };
    return descriptions[level] || descriptions[3];
  };

  // Render audience description
  const getAudienceDescription = (audience) => {
    const descriptions = {
      elementary: 'Elementary School - Ages 6-11, basic concepts',
      'high_school': 'High School - Ages 12-18, foundational knowledge',
      university: 'University - College-level academic content',
      professional: 'Professional - Industry-specific expertise'
    };
    return descriptions[audience] || descriptions.university;
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className={styles.form}>
      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>Textbook Information</h3>

        <Input
          label="Textbook Title"
          id="title"
          type="text"
          placeholder="Enter a title for your textbook"
          {...register('title', {
            required: 'Title is required',
            maxLength: {
              value: 255,
              message: 'Title must be less than 255 characters'
            }
          })}
          error={errors.title?.message || formErrors.title}
          required
        />

        <Input
          label="Description"
          id="description"
          type="text"
          placeholder="Brief description of the textbook content"
          {...register('description')}
          helperText="Optional: Describe the main topics or purpose of the textbook"
        />
      </div>

      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>Source Content</h3>

        <div className={styles.uploadSection}>
          <UploadArea
            onFilesUploaded={handleFilesUploaded}
            onUploadProgress={handleUploadProgress}
            acceptedFiles={acceptedFiles}
            setAcceptedFiles={setAcceptedFiles}
          />

          {acceptedFiles.length > 0 && (
            <p className={styles.fileCount}>
              {acceptedFiles.length} file(s) selected
            </p>
          )}
        </div>
      </div>

      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>Generation Parameters</h3>

        <div className={styles.parameterGrid}>
          <div className={styles.parameterItem}>
            <label htmlFor="targetAudience" className={styles.parameterLabel}>
              Target Audience
            </label>
            <select
              id="targetAudience"
              className={clsx(styles.select, errors.targetAudience && styles.error)}
              {...register('targetAudience')}
            >
              <option value="elementary">Elementary School</option>
              <option value="high_school">High School</option>
              <option value="university">University</option>
              <option value="professional">Professional</option>
            </select>
            <p className={styles.parameterHelper}>
              {getAudienceDescription(targetAudience)}
            </p>
            {errors.targetAudience && (
              <p className={styles.errorMessage}>
                {errors.targetAudience.message}
              </p>
            )}
          </div>

          <div className={styles.parameterItem}>
            <label htmlFor="difficultyLevel" className={styles.parameterLabel}>
              Difficulty Level: {difficultyLevel}/5
            </label>
            <input
              id="difficultyLevel"
              type="range"
              min="1"
              max="5"
              className={styles.slider}
              {...register('difficultyLevel', {
                valueAsNumber: true,
                validate: value => {
                  if (value < 1 || value > 5) {
                    return 'Difficulty level must be between 1 and 5';
                  }
                  return true;
                }
              })}
            />
            <p className={styles.parameterHelper}>
              {getDifficultyDescription(difficultyLevel)}
            </p>
            {errors.difficultyLevel && (
              <p className={styles.errorMessage}>
                {errors.difficultyLevel.message}
              </p>
            )}
          </div>

          <Input
            label="Subject Focus"
            id="subjectFocus"
            type="text"
            placeholder="e.g., Mathematics, Biology, Computer Science"
            {...register('subjectFocus')}
            helperText="Specify the main subject area for focused content"
          />

          <Input
            label="Estimated Length (pages)"
            id="estimatedLength"
            type="number"
            placeholder="e.g., 50"
            {...register('estimatedLength', {
              valueAsNumber: true,
              min: {
                value: 1,
                message: 'Length must be at least 1 page'
              },
              max: {
                value: 500,
                message: 'Length must be no more than 500 pages'
              }
            })}
            error={errors.estimatedLength?.message}
            helperText="Approximate number of pages for the generated textbook"
          />
        </div>
      </div>

      {formErrors.submit && (
        <div className={styles.submitError}>
          <p className={styles.errorMessage}>{formErrors.submit}</p>
        </div>
      )}

      <div className={styles.formActions}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting || acceptedFiles.length === 0}
          loading={isSubmitting}
        >
          {isSubmitting ? 'Generating Textbook...' : 'Generate Textbook'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default GeneratorForm;