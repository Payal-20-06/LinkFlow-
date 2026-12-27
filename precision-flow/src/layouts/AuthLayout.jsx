import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import BrandLogo from '../components/BrandLogo/BrandLogo';
import './AuthLayout.css';

const AuthLayout = ({ children }) => {
  return (
    <div className="pf-auth-layout">
      {/* Left panel — Obsidian Black minimal brand panel */}
      <div className="pf-auth-panel pf-auth-panel--brand">
        <div className="pf-auth-grid-bg" aria-hidden="true" />
        <div className="pf-auth-brand">
          <Link to={ROUTES.HOME} className="pf-auth-brand__logo">
            <BrandLogo size={38} variant="light" />
            <span>LinkFlow</span>
          </Link>

          <h1 className="pf-auth-brand__headline">
            Shorten. Track.
            <br />
            <span>Analyze cleanly.</span>
          </h1>

          <p className="pf-auth-brand__sub">
            Minimal monochrome precision on entry, with a vibrant customizable analytics workspace waiting inside.
          </p>

          <div className="pf-auth-stats">
            {[
              { value: '50M+', label: 'Links Shortened' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '180+', label: 'Countries' },
            ].map((s) => (
              <div key={s.label} className="pf-auth-stat">
                <span className="pf-auth-stat__value">{s.value}</span>
                <span className="pf-auth-stat__label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — Pure White crisp form panel */}
      <div className="pf-auth-panel pf-auth-panel--form">
        <div className="pf-auth-form-container anim-fadeInUp">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
