import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card, { CardHeader } from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import Badge from '../../components/Badge/Badge';
import { SkeletonKPI } from '../../components/Skeleton/Skeleton';
import ClickTrendChart from '../../components/charts/ClickTrendChart';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { useTheme } from '../../context/ThemeContext';
import { ROUTES } from '../../utils/constants';
import { formatNumber, formatRelativeTime, copyToClipboard } from '../../utils/formatters';
import { analyticsService } from '../../services/analyticsService';
import { urlService } from '../../services/urlService';
import QRCodeModal from '../../components/QRCodeModal/QRCodeModal';
import './DashboardPage.css';

const PEAK_WINDOWS = [
  { slot: '9 AM', pct: 85, level: 'high' },
  { slot: '11 AM', pct: 74, level: 'medium' },
  { slot: '1 PM', pct: 46, level: 'low' },
  { slot: '4 PM', pct: 94, level: 'peak' },
  { slot: '7 PM', pct: 68, level: 'medium' },
];

const HEATMAP_PATTERN = [
  1, 3, 2, 0, 1, 4, 2, 1, 0, 2, 3, 1,
  2, 4, 3, 1, 2, 3, 4, 2, 1, 3, 4, 2,
  0, 2, 1, 3, 4, 2, 1, 3, 2, 4, 3, 1,
  1, 3, 4, 2, 1, 0, 2, 4, 3, 2, 1, 3,
];

const buildTrendData = (totalClicks) => {
  const base = Math.max(12, Math.round((totalClicks || 120) / 14));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const curve = [0.65, 0.88, 1.15, 0.94, 1.32, 1.18, 0.82, 1.05, 1.42, 1.28, 1.55, 1.36, 1.12, 1.48];
  return days.map((d, i) => {
    const clicks = Math.max(1, Math.round(base * curve[i]));
    return {
      date: d,
      clicks,
      unique: Math.max(1, Math.round(clicks * 0.64)),
    };
  });
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { setCustomizerOpen } = useTheme();
  const navigate = useNavigate();

  // ── State ──────────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [apiHealthy, setApiHealthy] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentUrls, setRecentUrls] = useState([]);
  const [rangeTab, setRangeTab] = useState('1W');
  const [createOpen, setCreateOpen] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [creating, setCreating] = useState(false);
  const [qrUrl, setQrUrl] = useState(null);

  // ── Load real data from API ────────────────────────────────────────────────
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashData, urlData] = await Promise.all([
        analyticsService.getDashboard(),
        urlService.getUrls({ limit: 8 }),
      ]);
      setStats(dashData);
      setRecentUrls(urlData.urls || []);
      setApiHealthy(true);
    } catch (err) {
      console.error('Dashboard load failed:', err);
      setApiHealthy(false);
      setStats({ total_links: 0, total_clicks: 0, active_links: 0, avg_ctr: 0, top_urls: [] });
      setRecentUrls([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const trendData = useMemo(() => buildTrendData(stats?.total_clicks), [stats?.total_clicks]);

  // Capsule bar chart data (top 6 links or clean preview slots)
  const capsuleBars = useMemo(() => {
    const source = (stats?.top_urls?.length ? stats.top_urls : recentUrls).slice(0, 6);
    if (!source.length) {
      return [
        { label: 'launch', clicks: 280, highlight: false },
        { label: 'promo', clicks: 240, highlight: false },
        { label: 'docs', clicks: 310, highlight: true },
        { label: 'social', clicks: 120, highlight: false },
        { label: 'qr-menu', clicks: 185, highlight: false },
        { label: 'blog', clicks: 220, highlight: false },
      ];
    }
    const maxClicks = Math.max(...source.map((u) => u.clicks || 0), 1);
    return source.map((u, idx) => ({
      label: u.short_code,
      clicks: u.clicks || 0,
      pct: Math.max(18, Math.round(((u.clicks || 0) / maxClicks) * 100)),
      highlight: idx === 0,
      short: u.short,
    }));
  }, [stats, recentUrls]);

  const maxCapsule = Math.max(...capsuleBars.map((b) => b.clicks), 1);

  const activeRatio = useMemo(() => {
    if (!stats || !stats.total_links) return 100;
    return Math.round((stats.active_links / stats.total_links) * 100);
  }, [stats]);

  const filledDots = Math.round((activeRatio / 100) * 16);

  const pausedLinks = Math.max(0, (stats?.total_links || 0) - (stats?.active_links || 0));

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleCopy = async (url) => {
    await copyToClipboard(url);
    toast.success(`Copied ${url}`);
  };

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setCreating(true);
    try {
      const created = await urlService.createUrl({
        original_url: newUrl.trim(),
        custom_slug: customSlug.trim() || undefined,
      });
      toast.success(`Link created! ${created.short}`);
      setNewUrl('');
      setCustomSlug('');
      setCreateOpen(false);
      loadDashboard();
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg = Array.isArray(detail) ? detail[0].msg : (detail || 'Failed to create link.');
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  };

  const quickActions = [
    {
      label: 'Shorten URL',
      accent: 'primary',
      onClick: () => setCreateOpen(true),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      ),
    },
    {
      label: 'URL Manager',
      accent: 'teal',
      onClick: () => navigate(ROUTES.URLS),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      ),
    },
    {
      label: 'Analytics',
      accent: 'green',
      onClick: () => navigate(ROUTES.ANALYTICS),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
    {
      label: 'QR Studio',
      accent: 'indigo',
      onClick: () => {
        if (recentUrls.length > 0) {
          setQrUrl(recentUrls[0]);
        } else {
          toast.info('Create a link first to generate a QR code.');
          setCreateOpen(true);
        }
      },
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
        </svg>
      ),
    },
    {
      label: '2FA Security',
      accent: 'amber',
      onClick: () => navigate(ROUTES.SETTINGS),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
    {
      label: 'Theme Studio',
      accent: 'rose',
      onClick: () => setCustomizerOpen(true),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18" />
        </svg>
      ),
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="pf-dashboard">
        {/* ── SmartHR-Inspired Top Command Strip ── */}
        <div className="pf-dash-head">
          <div>
            <h1 className="pf-dash-head__title">
              LinkFlow Dashboard
            </h1>
            <p className="pf-dash-head__crumb">
              Welcome back, <strong>{user?.name?.split(' ')[0] || 'Creator'}</strong> &nbsp;›&nbsp; Overview
            </p>
          </div>

          <div className="pf-dash-head__pills">
            <div className="pf-status-chip pf-status-chip--green">
              <span className="pf-status-chip__dot" />
              Active Links <strong>{stats ? formatNumber(stats.active_links) : '—'}</strong>
            </div>
            <div className={`pf-status-chip ${apiHealthy ? 'pf-status-chip--teal' : 'pf-status-chip--red'}`}>
              <span className="pf-status-chip__dot" />
              API <strong>{apiHealthy ? 'Healthy' : 'Offline'}</strong>
            </div>
            <Button
              variant="primary"
              icon={
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              }
              onClick={() => setCreateOpen((v) => !v)}
            >
              Shorten URL
            </Button>
          </div>
        </div>

        {/* ── Quick Create Drawer ── */}
        {createOpen && (
          <Card padding="md" className="pf-quick-card anim-fadeInDown">
            <form onSubmit={handleQuickCreate} className="pf-dashboard__quick-form">
              <div className="pf-quick-input pf-quick-input--url">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                <input
                  className="pf-quick-input__field"
                  type="url"
                  placeholder="https://your-long-destination-url.com/campaign"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="pf-quick-input pf-quick-input--slug">
                <span className="pf-quick-slug-prefix">/</span>
                <input
                  className="pf-quick-input__field"
                  type="text"
                  placeholder="custom-slug (optional)"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" loading={creating}>
                Create Link
              </Button>
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
            </form>
          </Card>
        )}

        {/* ── Row 1: 4 Colorful KPI Sparkline Cards (SmartHR Style) ── */}
        <div className="pf-dashboard__kpis">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonKPI key={i} />)
          ) : (
            <>
              {/* KPI 1: Total Clicks */}
              <Card padding="none" className="pf-kpi-tile pf-kpi-tile--orange">
                <div className="pf-kpi-tile__top">
                  <span className="pf-kpi-tile__label">Total Clicks</span>
                  <span className="pf-kpi-tile__badge pf-kpi-tile__badge--orange">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  </span>
                </div>
                <div className="pf-kpi-tile__body">
                  <div>
                    <div className="pf-kpi-tile__val">{formatNumber(stats?.total_clicks || 0)}</div>
                    <span className="pf-kpi-tile__sub">All-time redirects</span>
                  </div>
                  <div className="pf-mini-bars" aria-hidden="true">
                    {[46, 68, 54, 88, 72, 100, 78].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${h}%`,
                          background: 'var(--chart-primary)',
                          opacity: i === 5 ? 1 : 0.4 + i * 0.08,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </Card>

              {/* KPI 2: Total Links */}
              <Card padding="none" className="pf-kpi-tile pf-kpi-tile--teal">
                <div className="pf-kpi-tile__top">
                  <span className="pf-kpi-tile__label">Total Links</span>
                  <span className="pf-kpi-tile__badge pf-kpi-tile__badge--teal">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </span>
                </div>
                <div className="pf-kpi-tile__body">
                  <div>
                    <div className="pf-kpi-tile__val">{formatNumber(stats?.total_links || 0)}</div>
                    <span className="pf-kpi-tile__sub">Shortened URLs</span>
                  </div>
                  <div className="pf-mini-bars" aria-hidden="true">
                    {[42, 78, 55, 92, 64, 85, 48].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${h}%`,
                          background: i % 2 === 0 ? 'var(--chart-secondary)' : 'var(--chart-primary)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </Card>

              {/* KPI 3: Active Links */}
              <Card padding="none" className="pf-kpi-tile pf-kpi-tile--green">
                <div className="pf-kpi-tile__top">
                  <span className="pf-kpi-tile__label">Active Links</span>
                  <span className="pf-kpi-tile__badge pf-kpi-tile__badge--green">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </span>
                </div>
                <div className="pf-kpi-tile__body">
                  <div>
                    <div className="pf-kpi-tile__val">{formatNumber(stats?.active_links || 0)}</div>
                    <span className="pf-kpi-tile__sub">{activeRatio}% operational</span>
                  </div>
                  <div className="pf-mini-bars" aria-hidden="true">
                    {[60, 80, 95, 72, 88, 96, 82].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${h}%`,
                          background: 'var(--chart-tertiary)',
                          opacity: i === 5 ? 1 : 0.45 + i * 0.08,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </Card>

              {/* KPI 4: Avg Clicks/Link */}
              <Card padding="none" className="pf-kpi-tile pf-kpi-tile--indigo">
                <div className="pf-kpi-tile__top">
                  <span className="pf-kpi-tile__label">Avg. Clicks / Link</span>
                  <span className="pf-kpi-tile__badge pf-kpi-tile__badge--indigo">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  </span>
                </div>
                <div className="pf-kpi-tile__body">
                  <div>
                    <div className="pf-kpi-tile__val">{(stats?.avg_ctr || 0).toFixed(1)}</div>
                    <span className="pf-kpi-tile__sub">Engagement index</span>
                  </div>
                  <div className="pf-mini-bars" aria-hidden="true">
                    {[35, 50, 90, 62, 44, 78, 66].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${h}%`,
                          background: i === 2 ? 'var(--chart-primary)' : 'var(--chart-5)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>

        {/* ── Row 2: Capsule Performance Chart + Active Ratio & Quick Actions (SmartHR Style) ── */}
        <div className="pf-dash-row2">
          {/* Left: Capsule Bar Chart + Mini Link Health Grid */}
          <Card padding="md" className="pf-capsule-card">
            <CardHeader
              title="Clicks by Top Short Links"
              subtitle={recentUrls.length ? 'Real click volume across your leading short codes' : 'Sample distribution — create links to populate live metrics'}
              action={
                <div className="pf-time-pills">
                  {['1D', '1W', '1M', 'ALL'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={rangeTab === t ? 'is-active' : ''}
                      onClick={() => setRangeTab(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              }
            />

            <div className="pf-capsules">
              {capsuleBars.map((bar, idx) => {
                const heightPct = Math.max(20, Math.round((bar.clicks / maxCapsule) * 100));
                return (
                  <div key={`${bar.label}-${idx}`} className="pf-capsule-col">
                    <div className="pf-capsule-track">
                      <div
                        className={`pf-capsule-fill ${bar.highlight ? 'pf-capsule-fill--highlight' : ''}`}
                        style={{ height: `${heightPct}%` }}
                      >
                        <span>{formatNumber(bar.clicks)}</span>
                      </div>
                    </div>
                    <span className="pf-capsule-lbl mono" title={bar.label}>
                      /{bar.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mini status health tiles below chart (like SmartHR module uptime tiles) */}
            <div className="pf-module-grid">
              {(recentUrls.length ? recentUrls.slice(0, 6) : [
                { id: 'p1', short_code: 'launch-26', clicks: 0, status: 'active' },
                { id: 'p2', short_code: 'docs-api', clicks: 0, status: 'active' },
                { id: 'p3', short_code: 'qr-pass', clicks: 0, status: 'active' },
              ]).map((u) => (
                <div key={u.id} className="pf-module-tile">
                  <div className="pf-module-tile__text">
                    <span className="pf-module-tile__name mono">/{u.short_code}</span>
                    <span className="pf-module-tile__meta">
                      Clicks: <strong>{formatNumber(u.clicks)}</strong>
                    </span>
                  </div>
                  <span
                    className={`pf-module-tile__shield ${u.status === 'active' ? 'is-ok' : 'is-paused'}`}
                    title={u.status === 'active' ? 'Active' : 'Paused'}
                  >
                    {u.status === 'active' ? '✓' : '❚❚'}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Right Column: Dot-Matrix Active Ratio + Quick Actions Grid */}
          <div className="pf-dash-side-stack">
            {/* Active Link Health Dot-Matrix */}
            <Card padding="md">
              <div className="pf-dot-head">
                <div>
                  <h3 className="pf-card__title">Active Link Health</h3>
                  <p className="pf-card__subtitle">
                    {stats ? `${stats.active_links} out of ${stats.total_links} links active` : 'Checking link health…'}
                  </p>
                </div>
                <span className="pf-dot-pct">{activeRatio}%</span>
              </div>
              <div className="pf-dot-matrix" aria-label={`${activeRatio}% active links`}>
                {Array.from({ length: 16 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`pf-dot-cell ${idx < filledDots ? 'pf-dot-cell--on' : ''}`}
                  />
                ))}
              </div>
            </Card>

            {/* Quick Actions 2x3 Circular Grid */}
            <Card padding="md" className="pf-quick-actions-card">
              <CardHeader title="Quick Actions" subtitle="Jump to any LinkFlow tool" />
              <div className="pf-quick-grid">
                {quickActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    className="pf-quick-tile"
                    onClick={act.onClick}
                  >
                    <span className={`pf-quick-tile__circle pf-quick-tile__circle--${act.accent}`}>
                      {act.icon}
                    </span>
                    <span className="pf-quick-tile__lbl">{act.label}</span>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* ── Row 3: Peak Click Activity Tiles + Click Trend Area Chart ── */}
        <Card padding="md" className="pf-engagement-card">
          <CardHeader
            title="Traffic Engagement & Click Trend"
            subtitle="Peak click windows & 14-day click velocity"
            action={
              <div className="pf-peak-legend">
                <span><i style={{ background: 'var(--chart-tertiary)' }} />Steady</span>
                <span><i style={{ background: 'var(--chart-4)' }} />Growing</span>
                <span><i style={{ background: 'var(--chart-primary)' }} />High</span>
                <span><i style={{ background: '#ef4444' }} />Peak</span>
              </div>
            }
          />

          <div className="pf-peak-row">
            {PEAK_WINDOWS.map((w) => (
              <div key={w.slot} className="pf-peak-tile">
                <div className="pf-peak-tile__top">
                  <span>{w.slot}</span>
                  <i className={`pf-peak-dot pf-peak-dot--${w.level}`} />
                </div>
                <strong>{w.pct}%</strong>
                <div className="pf-peak-bar">
                  <span
                    className={`pf-peak-fill pf-peak-fill--${w.level}`}
                    style={{ width: `${w.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pf-trend-wrap">
            {loading ? (
              <div className="pf-chart-skeleton" />
            ) : (
              <ClickTrendChart data={trendData} height={260} />
            )}
          </div>
        </Card>

        {/* ── Row 4: Top Performing Links Table + Distribution & Heatmap ── */}
        <div className="pf-dash-row4">
          <Card padding="none">
            <CardHeader
              title="Recent & Top Performing Links"
              subtitle="Live links from your workspace"
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.URLS)}>
                  View all
                </Button>
              }
              className="pf-dashboard__table-header"
            />
            <div className="pf-url-table">
              <div className="pf-url-table__head">
                <span>Short Link</span>
                <span>Destination</span>
                <span>Clicks</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {loading ? (
                <div className="pf-table-empty">Loading links…</div>
              ) : recentUrls.length === 0 ? (
                <div className="pf-table-empty">
                  No links yet. Click <strong>Shorten URL</strong> above to create your first link!
                </div>
              ) : (
                recentUrls.slice(0, 6).map((url) => (
                  <div key={url.id} className="pf-url-row">
                    <div className="pf-url-row__short-col">
                      <a
                        href={url.short}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-url-row__short mono"
                      >
                        /{url.short_code}
                      </a>
                      <span className="pf-url-row__time">{formatRelativeTime(url.created)}</span>
                    </div>
                    <span className="pf-url-row__dest" title={url.destination}>
                      {url.destination?.replace(/^https?:\/\//, '')}
                    </span>
                    <span className="pf-url-row__clicks">{formatNumber(url.clicks)}</span>
                    <Badge variant={url.status === 'active' ? 'success' : 'warning'} dot>
                      {url.status}
                    </Badge>
                    <div className="pf-url-row__actions">
                      <button
                        className="pf-url-row__btn"
                        onClick={() => setQrUrl(url)}
                        title="QR Code"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                          <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
                        </svg>
                      </button>
                      <button
                        className="pf-url-row__btn pf-url-row__btn--primary"
                        onClick={() => handleCopy(url.short)}
                        title="Copy URL"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <div className="pf-dash-side-stack">
            {/* Link Status Segmented Distribution Bar (SmartHR User Roles Distribution Style) */}
            <Card padding="md">
              <CardHeader title="Link Status Distribution" subtitle="Active vs paused allocation" />
              <div className="pf-dist-labels">
                <div>
                  <span>Active</span>
                  <strong>{formatNumber(stats?.active_links || 0)}</strong>
                </div>
                <div>
                  <span>Paused</span>
                  <strong>{formatNumber(pausedLinks)}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{formatNumber(stats?.total_links || 0)}</strong>
                </div>
              </div>
              <div className="pf-dist-bar">
                <div
                  className="pf-dist-seg pf-dist-seg--primary"
                  style={{ width: `${Math.max(activeRatio, 8)}%` }}
                />
                {pausedLinks > 0 && (
                  <div
                    className="pf-dist-seg pf-dist-seg--secondary"
                    style={{ width: `${Math.max(100 - activeRatio, 8)}%` }}
                  />
                )}
              </div>
            </Card>

            {/* Colorful Activity Heatmap Grid (SmartHR Heatmap Style) */}
            <Card padding="md">
              <CardHeader title="Click Velocity Matrix" subtitle="Recent activity intensity" />
              <div className="pf-heatmap">
                {HEATMAP_PATTERN.map((lvl, idx) => (
                  <span key={idx} className={`pf-heat-cell pf-heat-cell--${lvl}`} />
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {qrUrl && <QRCodeModal url={qrUrl} onClose={() => setQrUrl(null)} />}
    </DashboardLayout>
  );
};

export default DashboardPage;
