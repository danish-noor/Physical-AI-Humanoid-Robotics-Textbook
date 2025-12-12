import React, { useState, useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import Button from '../components/Common/Button';
import ProgressBar from '../components/Common/ProgressBar';
import { textbookApi } from '../services/api';
import { formatTextbookStatus, formatDate } from '../utils/formatters';
import styles from './dashboard.module.css';

function DashboardPage() {
  const [textbooks, setTextbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user's textbooks
  useEffect(() => {
    const fetchTextbooks = async () => {
      try {
        setLoading(true);
        // In a real implementation, this would fetch from the API
        // For now, we'll simulate data
        const mockTextbooks = [
          {
            id: '1',
            title: 'Introduction to Physics',
            description: 'A comprehensive textbook covering basic physics concepts',
            status: 'completed',
            created_at: '2025-12-01T10:30:00Z',
            updated_at: '2025-12-01T12:45:00Z',
            export_formats: ['PDF', 'HTML', 'EPUB']
          },
          {
            id: '2',
            title: 'Computer Science Fundamentals',
            description: 'Essential concepts for computer science students',
            status: 'generating',
            created_at: '2025-12-02T09:15:00Z',
            updated_at: '2025-12-02T11:20:00Z',
            progress: {
              percentage: 65,
              current_step: 'ai_generation',
              estimated_completion: '2025-12-02T14:00:00Z'
            }
          },
          {
            id: '3',
            title: 'Biology Essentials',
            description: 'Core biological concepts for high school students',
            status: 'draft',
            created_at: '2025-12-03T14:20:00Z',
            updated_at: '2025-12-03T14:20:00Z'
          }
        ];

        setTextbooks(mockTextbooks);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTextbooks();
  }, []);

  // Handle textbook deletion
  const handleDeleteTextbook = async (id) => {
    try {
      // In a real implementation, this would call the API
      setTextbooks(prev => prev.filter(tb => tb.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <Layout title="Dashboard" description="Your textbook generation dashboard">
        <main className={styles.dashboard}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Loading your textbooks...</p>
          </div>
        </main>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Dashboard" description="Your textbook generation dashboard">
        <main className={styles.dashboard}>
          <div className={styles.errorContainer}>
            <h2 className={styles.errorTitle}>Error Loading Dashboard</h2>
            <p className={styles.errorMessage}>{error}</p>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </main>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard" description="Your textbook generation dashboard">
      <main className={styles.dashboard}>
        <div className={styles.header}>
          <h1 className={styles.title}>Textbook Generation Dashboard</h1>
          <p className={styles.subtitle}>Manage your textbooks and generation tasks</p>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3 className={styles.statNumber}>{textbooks.length}</h3>
            <p className={styles.statLabel}>Total Textbooks</p>
          </div>
          <div className={styles.statCard}>
            <h3 className={styles.statNumber}>
              {textbooks.filter(tb => tb.status === 'completed').length}
            </h3>
            <p className={styles.statLabel}>Completed</p>
          </div>
          <div className={styles.statCard}>
            <h3 className={styles.statNumber}>
              {textbooks.filter(tb => tb.status === 'generating').length}
            </h3>
            <p className={styles.statLabel}>In Progress</p>
          </div>
        </div>

        <div className={styles.actions}>
          <Link to="/textbook-generator">
            <Button variant="primary" size="large">
              Create New Textbook
            </Button>
          </Link>
        </div>

        <div className={styles.textbooksSection}>
          <h2 className={styles.sectionTitle}>Your Textbooks</h2>

          {textbooks.length === 0 ? (
            <div className={styles.emptyState}>
              <p>You haven't created any textbooks yet.</p>
              <Link to="/textbook-generator">
                <Button variant="primary">
                  Create Your First Textbook
                </Button>
              </Link>
            </div>
          ) : (
            <div className={styles.textbookList}>
              {textbooks.map((textbook) => (
                <div key={textbook.id} className={styles.textbookCard}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>
                      <Link to={`/textbook/${textbook.id}`} className={styles.cardLink}>
                        {textbook.title}
                      </Link>
                    </h3>
                    <span className={clsx(
                      styles.statusBadge,
                      styles[textbook.status]
                    )}>
                      {formatTextbookStatus(textbook.status)}
                    </span>
                  </div>

                  <p className={styles.cardDescription}>
                    {textbook.description}
                  </p>

                  {textbook.status === 'generating' && textbook.progress && (
                    <div className={styles.progressSection}>
                      <ProgressBar
                        percentage={textbook.progress.percentage}
                        label="Generation Progress"
                        showPercentage={true}
                      />
                      <p className={styles.currentStep}>
                        Current: {textbook.progress.current_step.replace('_', ' ')}
                      </p>
                      {textbook.progress.estimated_completion && (
                        <p className={styles.estimatedTime}>
                          Est. completion: {new Date(textbook.progress.estimated_completion).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  )}

                  <div className={styles.cardFooter}>
                    <div className={styles.cardMeta}>
                      <span className={styles.metaItem}>
                        Created: {formatDate(textbook.created_at)}
                      </span>
                      <span className={styles.metaItem}>
                        Updated: {formatDate(textbook.updated_at)}
                      </span>
                    </div>

                    <div className={styles.cardActions}>
                      {textbook.status === 'completed' && (
                        <Link to={`/textbook/${textbook.id}`}>
                          <Button variant="secondary" size="small">
                            View
                          </Button>
                        </Link>
                      )}

                      {(textbook.status === 'completed' || textbook.status === 'draft') && (
                        <Link to={`/textbook-generator?edit=${textbook.id}`}>
                          <Button variant="secondary" size="small">
                            Edit
                          </Button>
                        </Link>
                      )}

                      <Button
                        variant="danger"
                        size="small"
                        onClick={() => handleDeleteTextbook(textbook.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </Layout>
  );
}

export default DashboardPage;