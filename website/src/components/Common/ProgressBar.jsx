import React from 'react';
import clsx from 'clsx';
import styles from './ProgressBar.module.css';

const ProgressBar = ({
  percentage,
  label,
  showPercentage = true,
  variant = 'primary',
  size = 'medium',
  className = '',
  ...props
}) => {
  const progressBarClass = clsx(
    styles.progressBar,
    styles[variant],
    styles[size],
    className
  );

  const progressStyle = {
    width: `${percentage}%`,
  };

  return (
    <div className={styles.container}>
      {label && (
        <div className={styles.labelRow}>
          <span className={styles.label}>{label}</span>
          {showPercentage && (
            <span className={styles.percentage}>{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className={progressBarClass} {...props}>
        <div
          className={styles.progressFill}
          style={progressStyle}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          {showPercentage && percentage > 20 && ( // Only show text if it fits
            <span className={styles.progressText}>{Math.round(percentage)}%</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;