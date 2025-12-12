import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './index.module.css';

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/textbook-generator">
            Generate Textbook Now
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={`Hello from ${siteConfig.title}`}
      description="AI-powered textbook creation for educators">
      <HomepageHeader />
      <main>
        <section className={styles.features}>
          <div className="container">
            <div className="row">
              <div className="col col--4">
                <h3>AI-Powered Generation</h3>
                <p>Our advanced AI creates comprehensive textbooks from your source materials.</p>
              </div>
              <div className="col col--4">
                <h3>Easy Customization</h3>
                <p>Adjust parameters like target audience, difficulty level, and subject focus.</p>
              </div>
              <div className="col col--4">
                <h3>Multiple Formats</h3>
                <p>Export your textbooks in PDF, HTML, and EPUB formats.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}