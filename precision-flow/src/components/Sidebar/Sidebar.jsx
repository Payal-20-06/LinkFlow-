import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';
import { useTheme, DASHBOARD_THEMES } from '../../context/ThemeContext';
import Avatar from '../Avatar/Avatar';
import BrandLogo from '../BrandLogo/BrandLogo';
import './Sidebar.css';

const mainNavItems = [
  {
    to: ROUTES.DASHBOARD,
    label: 'Dashboard',
    end: true,
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    to: ROUTES.URLS,
    label: 'URL Manager',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    to: ROUTES.ANALYTICS,
    label: 'Analytics',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

const accountNavItems = [
  {
    to: ROUTES.PROFILE,
    label: 'Profile',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    to: ROUTES.SETTINGS,
    label: 'Settings',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

const Sidebar = ({ className = '', onNavigate }) => {
  const { user, logout } = useAuth();
  const { preset, sidebarStyle, isDark, setPreset, toggleDarkMode, setCustomizerOpen } = useTheme();
  const navigate = useNavigate();
  const useLightLogo = isDark || sidebarStyle === 'dark';

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <aside className={`pf-sidebar ${className}`}>
      {/* Brand */}
      <div className="pf-sidebar__logo">
        <div className="pf-sidebar__logo-img">
          <BrandLogo size={34} variant={useLightLogo ? 'light' : 'dark'} />
        </div>
        <span className="pf-sidebar__logo-text">
          Link<span>Flow</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="pf-sidebar__nav" aria-label="Main navigation">
        <div className="pf-sidebar__section">
          <span className="pf-sidebar__section-title">MAIN MENU</span>
          <ul className="pf-sidebar__nav-list">
            {mainNavItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `pf-sidebar__nav-item ${isActive ? 'pf-sidebar__nav-item--active' : ''}`
                  }
                >
                  <span className="pf-sidebar__nav-icon">{item.icon}</span>
                  <span className="pf-sidebar__nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="pf-sidebar__section">
          <span className="pf-sidebar__section-title">WORKSPACE</span>
          <ul className="pf-sidebar__nav-list">
            {accountNavItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `pf-sidebar__nav-item ${isActive ? 'pf-sidebar__nav-item--active' : ''}`
                  }
                >
                  <span className="pf-sidebar__nav-icon">{item.icon}</span>
                  <span className="pf-sidebar__nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Theme & Layout Section (inspired by SmartHR sidebar) */}
        <div className="pf-sidebar__section">
          <span className="pf-sidebar__section-title">THEME &amp; STYLE</span>

          <div className="pf-sidebar__swatches" role="group" aria-label="Quick color themes">
            {DASHBOARD_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.name}
                className={`pf-sidebar__swatch ${preset === t.id ? 'pf-sidebar__swatch--active' : ''}`}
                style={{ background: `linear-gradient(135deg, ${t.swatches[0]} 50%, ${t.swatches[1]} 50%)` }}
                onClick={() => setPreset(t.id)}
              />
            ))}
          </div>

          <button
            type="button"
            className="pf-sidebar__nav-item pf-sidebar__action-item"
            onClick={toggleDarkMode}
          >
            <span className="pf-sidebar__nav-icon">
              {isDark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </span>
            <span className="pf-sidebar__nav-label">{isDark ? 'Light Colorful' : 'Midnight Dark'}</span>
          </button>

          <button
            type="button"
            className="pf-sidebar__nav-item pf-sidebar__action-item"
            onClick={() => setCustomizerOpen(true)}
          >
            <span className="pf-sidebar__nav-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
              </svg>
            </span>
            <span className="pf-sidebar__nav-label">Customize Theme</span>
          </button>
        </div>
      </nav>

      {/* Bottom User Card */}
      <div className="pf-sidebar__bottom">
        <div className="pf-sidebar__divider" />
        <div className="pf-sidebar__user-row">
          <NavLink
            to={ROUTES.PROFILE}
            onClick={onNavigate}
            className={({ isActive }) =>
              `pf-sidebar__user ${isActive ? 'pf-sidebar__user--active' : ''}`
            }
          >
            <Avatar name={user?.name || 'User'} src={user?.avatar} size="sm" />
            <div className="pf-sidebar__user-info">
              <span className="pf-sidebar__user-name">{user?.name || 'User'}</span>
              <span className="pf-sidebar__user-email">{user?.email || ''}</span>
            </div>
          </NavLink>
          <button
            className="pf-sidebar__logout"
            onClick={handleLogout}
            aria-label="Logout"
            title="Log out"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
