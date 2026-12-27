import React from 'react';
import {
  useTheme,
  DASHBOARD_THEMES,
  SIDEBAR_STYLES,
} from '../../context/ThemeContext';
import './ThemeCustomizer.css';

const ThemeCustomizer = () => {
  const {
    preset,
    sidebarStyle,
    density,
    setPreset,
    setSidebarStyle,
    setDensity,
    resetTheme,
    customizerOpen,
    setCustomizerOpen,
  } = useTheme();

  if (!customizerOpen) return null;

  return (
    <div
      className="lf-customizer-backdrop"
      onClick={() => setCustomizerOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Dashboard Theme Customizer"
    >
      <aside
        className="lf-customizer anim-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lf-customizer__header">
          <div>
            <h3>Theme Customizer</h3>
            <p>Personalize your LinkFlow dashboard colors & layout</p>
          </div>
          <button
            type="button"
            className="lf-customizer__close"
            onClick={() => setCustomizerOpen(false)}
            aria-label="Close theme customizer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="lf-customizer__body">
          {/* Colorful Theme Presets */}
          <div className="lf-customizer__group">
            <span className="lf-customizer__label">Color Theme</span>
            <div className="lf-theme-cards">
              {DASHBOARD_THEMES.map((t) => {
                const active = preset === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`lf-theme-card ${active ? 'lf-theme-card--active' : ''}`}
                    onClick={() => setPreset(t.id)}
                  >
                    <div className="lf-theme-card__top">
                      <span className="lf-theme-card__name">{t.name}</span>
                      {active && (
                        <span className="lf-theme-card__check">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      )}
                    </div>
                    <span className="lf-theme-card__desc">{t.desc}</span>
                    <div className="lf-theme-card__swatches">
                      {t.swatches.map((hex) => (
                        <span key={hex} style={{ background: hex }} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Style */}
          <div className="lf-customizer__group">
            <span className="lf-customizer__label">Sidebar Style</span>
            <div className="lf-seg-pills">
              {SIDEBAR_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`lf-seg-pill ${sidebarStyle === s.id ? 'lf-seg-pill--active' : ''}`}
                  onClick={() => setSidebarStyle(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Spacing Density */}
          <div className="lf-customizer__group">
            <span className="lf-customizer__label">Layout Density</span>
            <div className="lf-seg-pills">
              {[
                { id: 'comfortable', label: 'Comfortable' },
                { id: 'compact', label: 'Compact' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`lf-seg-pill ${density === d.id ? 'lf-seg-pill--active' : ''}`}
                  onClick={() => setDensity(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lf-customizer__footer">
          <button type="button" className="lf-customizer__reset" onClick={resetTheme}>
            Reset to Default
          </button>
          <button
            type="button"
            className="lf-customizer__done"
            onClick={() => setCustomizerOpen(false)}
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
};

export default ThemeCustomizer;
