import React, { useState, useEffect } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useLocation } from '@docusaurus/router';
import clsx from 'clsx';
import Button from '../Common/Button';
import authService from '../../services/auth';
import styles from './Header.module.css';

const Header = () => {
  const { siteConfig } = useDocusaurusContext();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        await authService.init();
        const user = authService.getUser();
        setCurrentUser(user);
      } catch (error) {
        console.error('Error checking auth status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const handleLogin = () => {
    authService.login();
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const isHomePage = location.pathname === '/' || location.pathname === '/index.html';

  return (
    <header className={clsx('hero hero--primary', styles.header)}>
      <nav className={styles.navbar}>
        <div className={styles.navbarContainer}>
          <div className={styles.logo}>
            <Link to="/" className={styles.logoLink}>
              <img src="/img/logo.svg" alt={siteConfig.title} className={styles.logoImg} />
              <span className={styles.logoText}>{siteConfig.title}</span>
            </Link>
          </div>

          <div className={styles.navItems}>
            {!isHomePage && (
              <Link to="/" className={styles.navItem}>
                Home
              </Link>
            )}
            <Link to="/textbook-generator" className={styles.navItem}>
              Generate Textbook
            </Link>
            <Link to="/dashboard" className={styles.navItem}>
              Dashboard
            </Link>
            <Link to="/docs" className={styles.navItem}>
              Docs
            </Link>
          </div>

          <div className={styles.authSection}>
            {isLoading ? (
              <div className={styles.loadingSpinner}></div>
            ) : currentUser ? (
              <div className={styles.userMenu}>
                <span className={styles.userName}>{currentUser.name}</span>
                <Button variant="secondary" size="small" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            ) : (
              <Button variant="primary" size="small" onClick={handleLogin}>
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;