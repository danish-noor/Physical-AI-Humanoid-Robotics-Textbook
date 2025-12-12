import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import styles from './Navigation.module.css';

const Navigation = ({ navigationItems = [] }) => {
  const location = useLocation();

  // Default navigation items if none provided
  const defaultNavItems = [
    { to: '/', label: 'Home', activePaths: ['/', '/index.html'] },
    { to: '/textbook-generator', label: 'Generate Textbook', activePaths: ['/textbook-generator'] },
    { to: '/dashboard', label: 'Dashboard', activePaths: ['/dashboard'] },
    { to: '/docs', label: 'Documentation', activePaths: ['/docs', '/docs/'] },
    { to: '/blog', label: 'Blog', activePaths: ['/blog', '/blog/'] },
  ];

  const navItems = navigationItems.length > 0 ? navigationItems : defaultNavItems;

  const isActive = (item) => {
    if (item.activePaths) {
      return item.activePaths.some(path =>
        location.pathname === path ||
        location.pathname.startsWith(path + '/') ||
        (path.endsWith('/') && location.pathname.startsWith(path))
      );
    }
    return location.pathname === item.to;
  };

  return (
    <nav className={styles.navigation}>
      <ul className={styles.navList}>
        {navItems.map((item, index) => (
          <li key={index} className={styles.navItem}>
            <Link
              to={item.to}
              className={clsx(
                styles.navLink,
                isActive(item) && styles.navLinkActive
              )}
              aria-current={isActive(item) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;