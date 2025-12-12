import React from 'react';
import clsx from 'clsx';
import Input from '../Common/Input';
import { formatTargetAudience, formatDifficultyLevel } from '../../utils/formatters';
import styles from './ParameterControls.module.css';

const ParameterControls = ({ parameters, onChange, errors = {} }) => {
  const handleChange = (field, value) => {
    if (onChange) {
      onChange({
        ...parameters,
        [field]: value
      });
    }
  };

  // Get difficulty level description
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

  // Get audience description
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
    <div className={styles.parameterControls}>
      <h3 className={styles.controlsTitle}>Generation Parameters</h3>

      <div className={styles.controlGroup}>
        <label htmlFor="targetAudience" className={styles.controlLabel}>
          Target Audience
        </label>
        <select
          id="targetAudience"
          className={clsx(styles.selectControl, errors.targetAudience && styles.error)}
          value={parameters.targetAudience || 'university'}
          onChange={(e) => handleChange('targetAudience', e.target.value)}
        >
          <option value="elementary">Elementary School</option>
          <option value="high_school">High School</option>
          <option value="university">University</option>
          <option value="professional">Professional</option>
        </select>
        <p className={styles.controlHelper}>
          {getAudienceDescription(parameters.targetAudience || 'university')}
        </p>
        {errors.targetAudience && (
          <p className={styles.errorMessage}>
            {errors.targetAudience}
          </p>
        )}
      </div>

      <div className={styles.controlGroup}>
        <label htmlFor="difficultyLevel" className={styles.controlLabel}>
          Difficulty Level: {parameters.difficultyLevel || 3}/5
        </label>
        <input
          id="difficultyLevel"
          type="range"
          min="1"
          max="5"
          className={styles.sliderControl}
          value={parameters.difficultyLevel || 3}
          onChange={(e) => handleChange('difficultyLevel', parseInt(e.target.value))}
        />
        <div className={styles.sliderLabels}>
          <span>1 - Beginner</span>
          <span>5 - Expert</span>
        </div>
        <p className={styles.controlHelper}>
          {getDifficultyDescription(parameters.difficultyLevel || 3)}
        </p>
        {errors.difficultyLevel && (
          <p className={styles.errorMessage}>
            {errors.difficultyLevel}
          </p>
        )}
      </div>

      <Input
        label="Subject Focus"
        id="subjectFocus"
        type="text"
        placeholder="e.g., Mathematics, Biology, Computer Science"
        value={parameters.subjectFocus || ''}
        onChange={(e) => handleChange('subjectFocus', e.target.value)}
        error={errors.subjectFocus}
        helperText="Specify the main subject area for focused content"
      />

      <Input
        label="Estimated Length (pages)"
        id="estimatedLength"
        type="number"
        placeholder="e.g., 50"
        value={parameters.estimatedLength || ''}
        onChange={(e) => handleChange('estimatedLength', parseInt(e.target.value) || null)}
        error={errors.estimatedLength}
        helperText="Approximate number of pages for the generated textbook"
      />

      <div className={styles.formattingSection}>
        <h4 className={styles.formattingTitle}>Formatting Preferences</h4>
        <Input
          label="Styling Preferences"
          id="formattingPreferences"
          type="text"
          placeholder="e.g., formal tone, include diagrams, specific citation style"
          value={parameters.formattingPreferences || ''}
          onChange={(e) => handleChange('formattingPreferences', e.target.value)}
          helperText="Describe any specific formatting or styling requirements"
        />
      </div>

      <div className={styles.aiSection}>
        <h4 className={styles.aiTitle}>AI Model Preferences</h4>
        <Input
          label="Model Selection"
          id="aiModelPreferences"
          type="text"
          placeholder="e.g., creative, factual, academic tone"
          value={parameters.aiModelPreferences || ''}
          onChange={(e) => handleChange('aiModelPreferences', e.target.value)}
          helperText="Specify any preferences for the AI model behavior"
        />
      </div>
    </div>
  );
};

export default ParameterControls;