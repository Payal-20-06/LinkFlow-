import React, { useState } from 'react';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import ThemeCustomizer from '../components/ThemeCustomizer/ThemeCustomizer';
import { useTheme } from '../context/ThemeContext';
import './DashboardLayout.css';

const DashboardLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { preset, sidebarStyle, density } = useTheme();

  return (
    <div
      className="lf-app pf-dash-layout"
      data-dash-theme={preset}
      data-sidebar-style={sidebarStyle}
      data-density={density}
    >
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="pf-dash-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        className={sidebarOpen ? 'pf-sidebar--open' : ''}
        onNavigate={() => setSidebarOpen(false)}
      />

      <div className="pf-dash-main">
        <Navbar
          title={title}
          onMenuToggle={() => setSidebarOpen((v) => !v)}
        />
        <main className="pf-dash-content page-enter">
          {children}
        </main>
      </div>

      <ThemeCustomizer />
    </div>
  );
};

export default DashboardLayout;
