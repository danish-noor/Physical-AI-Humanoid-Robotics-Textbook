import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import styles from './Footer.module.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={clsx('footer', styles.footer)}>
      <div className={styles.footerContainer}>
        <div className={styles.footerSections}>
          <div className={styles.footerSection}>
            <h3 className={styles.sectionTitle}>Resources</h3>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link to="/docs/intro" className={styles.link}>
                  Documentation
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/docs/tutorial" className={styles.link}>
                  Tutorials
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/docs/api" className={styles.link}>
                  API Reference
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/blog" className={styles.link}>
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerSection}>
            <h3 className={styles.sectionTitle}>Company</h3>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link to="/about" className={styles.link}>
                  About Us
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/contact" className={styles.link}>
                  Contact
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/pricing" className={styles.link}>
                  Pricing
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/careers" className={styles.link}>
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerSection}>
            <h3 className={styles.sectionTitle}>Legal</h3>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link to="/privacy" className={styles.link}>
                  Privacy Policy
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/terms" className={styles.link}>
                  Terms of Service
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/security" className={styles.link}>
                  Security
                </Link>
              </li>
              <li className={styles.linkItem}>
                <Link to="/compliance" className={styles.link}>
                  Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.copyright}>
            &copy; {currentYear} Textbook Generation Platform. All rights reserved.
          </div>
          <div className={styles.socialLinks}>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              Twitter
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              GitHub
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;