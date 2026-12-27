import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';
import BrandLogo from '../../components/BrandLogo/BrandLogo';
import './LandingPage.css';

const HERO_WORDS = ['Growth', 'Analytics', 'Reach', 'Workflow'];

const MARQUEE_ITEMS = [
  'CUSTOM SLUGS',
  'INSTANT QR STUDIO',
  '<10MS REDIRECTS',
  'REAL-TIME ANALYTICS',
  '2FA + GOOGLE OAUTH',
  '5 COLORFUL DASHBOARD THEMES',
];

const TESTIMONIALS = [
  {
    quote:
      'LinkFlow transformed how our marketing team manages campaigns. Instant custom slugs, live click attribution, and zero latency redirects in one minimal workspace.',
    author: 'Elena Vance',
    role: 'VP of Growth, Nordica Labs',
  },
  {
    quote:
      'Moving from legacy link tools to LinkFlow cut our redirect latency under 10ms and gave our engineers clean REST endpoints and QR automation out of the box.',
    author: 'Marcus Chen',
    role: 'Staff Engineer, RelayStack',
  },
  {
    quote:
      'The contrast between the distraction-free interface and the colorful real-time analytics dashboard makes daily link operations effortless for our entire team.',
    author: 'Priya Nair',
    role: 'Head of Digital, Studio Kova',
  },
];

const SOLUTIONS = [
  {
    num: '01',
    title: 'Link Management',
    desc: 'Create, pause, update, and organize thousands of branded short links with custom slugs and instant search.',
  },
  {
    num: '02',
    title: 'QR Code Studio',
    desc: 'Generate high-resolution downloadable QR codes automatically for every shortened URL — ready for print or web.',
  },
  {
    num: '03',
    title: 'Account Security',
    desc: 'Built-in Google OAuth, encrypted password recovery, and authenticator-app 2FA keep every link protected.',
  },
  {
    num: '04',
    title: 'Live Analytics',
    desc: 'Track clicks, engagement trends, top-performing destinations, and active link ratios in real time.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How fast are LinkFlow redirects and can I customize my short slugs?',
    a: 'Every redirect runs over an indexed lookup path with sub-10ms response time and clean 302 semantics. You can let LinkFlow generate a secure random code or pick your own custom slug like /launch-26.',
  },
  {
    q: 'Can I edit or pause a short link after sharing it?',
    a: 'Yes. From the URL Manager you can update the destination URL, rename titles, or toggle a link between Active and Paused at any time — without breaking printed QR codes or published posts.',
  },
  {
    q: 'How does the colorful dashboard theme customization work?',
    a: 'While the public landing and sign-in experience stays minimal black and white, your logged-in Dashboard includes a live Theme Customizer with 5 vibrant presets (Sunset Coral, Ocean Electric, Royal Berry, Emerald Mint, and Midnight Neon Dark), sidebar styles, and layout density controls.',
  },
  {
    q: 'Are QR codes included on the free plan?',
    a: 'Absolutely. Every link you create automatically gets a crisp downloadable QR code right from your Dashboard and URL Manager — completely free with no watermarks.',
  },
  {
    q: 'How does LinkFlow keep my account and links secure?',
    a: 'LinkFlow supports Google OAuth, bcrypt password hashing, JWT authentication, and full authenticator-app Two-Factor Authentication (2FA) via TOTP codes.',
  },
  {
    q: 'Is there an API for developers and automated workflows?',
    a: 'Yes. LinkFlow is powered by a clean FastAPI REST API under /api/v1 with endpoints for shortening, managing links, fetching analytics, and user profile management.',
  },
];

const PRICING_PLANS = [
  {
    id: 'free',
    tier: 'Forever Free',
    tag: null,
    monthly: '$0',
    yearly: '$0',
    desc: 'Everything individuals need to shorten and track links.',
    cta: 'Create free account',
    features: [
      'Up to 100 active short links',
      'Custom link slugs',
      'Instant QR code generator',
      '5 colorful dashboard themes',
    ],
  },
  {
    id: 'pro',
    tier: 'Pro Workspace',
    tag: 'Popular',
    monthly: '$15',
    yearly: '$12',
    desc: 'Built for creators, marketers, and growing teams.',
    cta: 'Start 14-day free trial',
    features: [
      'Unlimited short links & clicks',
      'Real-time click analytics',
      '2FA & Google OAuth security',
      'Full REST API access',
      'Priority email support',
    ],
  },
  {
    id: 'business',
    tier: 'Business Pack',
    tag: null,
    monthly: '$39',
    yearly: '$31',
    desc: 'High-volume redirect power with dedicated controls.',
    cta: 'Get Business',
    features: [
      'Everything in Pro',
      'Team roles & audit logs',
      'Custom branded domains',
      '99.99% uptime SLA',
    ],
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [quickInput, setQuickInput] = useState('');
  const [previewShort, setPreviewShort] = useState(null);
  const [copied, setCopied] = useState(false);
  const [billing, setBilling] = useState('monthly');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Kinetic hero word animation
  const [wordIdx, setWordIdx] = useState(0);

  // Click-to-invert interactive B&W boxes
  const [activeFeature, setActiveFeature] = useState(0);
  const [activeSolution, setActiveSolution] = useState(0);
  const [activePlan, setActivePlan] = useState('pro');
  const [activeFaq, setActiveFaq] = useState(0);

  useEffect(() => {
    if (isAuthenticated) navigate(ROUTES.DASHBOARD, { replace: true });
  }, [isAuthenticated, navigate]);

  // Rotate hero keyword smoothly
  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((i) => (i + 1) % HERO_WORDS.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  // Scroll-reveal text & sections
  useEffect(() => {
    const root = pageRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const nodes = root.querySelectorAll('.lf-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    nodes.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const val = quickInput.trim();
    if (!val) {
      navigate(ROUTES.REGISTER);
      return;
    }
    if (val.includes('http://') || val.includes('https://') || val.includes('.')) {
      const code = Math.random().toString(36).substring(2, 7);
      setPreviewShort(`linkflow.app/${code}`);
      setCopied(false);
    } else {
      navigate(ROUTES.REGISTER);
    }
  };

  const handleCopyPreview = () => {
    if (!previewShort) return;
    navigator.clipboard?.writeText(`https://${previewShort}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const nextTestimonial = () => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length);
  const prevTestimonial = () =>
    setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  const currentTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <div className="lf-landing" ref={pageRef}>
      {/* ── Minimal Monochrome Navbar ── */}
      <header className="lf-nav">
        <div className="lf-nav__inner">
          <Link to={ROUTES.HOME} className="lf-nav__brand">
            <BrandLogo size={32} variant="dark" />
            <span className="lf-nav__wordmark">LinkFlow</span>
          </Link>

          <nav className="lf-nav__links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#solutions">Solutions</a>
            <a href="#testimonials">Testimonials</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">Q&amp;A</a>
          </nav>

          <div className="lf-nav__actions">
            <Link to={ROUTES.LOGIN} className="lf-nav__login">
              Log in
            </Link>
            <Link to={ROUTES.REGISTER} className="lf-nav__cta">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ── Obsidian Black Hero Shell (Kinetic Text + Dashboard Mockup) ── */}
      <section className="lf-hero-wrap">
        <div className="lf-hero">
          <div className="lf-hero__grid-bg" aria-hidden="true" />

          <div className="lf-hero__content">
            <Link to={ROUTES.REGISTER} className="lf-hero__pill lf-stagger-1">
              <span className="lf-hero__pill-dot" />
              Version 2.0 is live — Explore colorful themes
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>

            <h1 className="lf-hero__title">
              <span className="lf-line-mask">
                <span className="lf-line-inner lf-stagger-2">Streamline Your Links,</span>
              </span>
              <span className="lf-line-mask">
                <span className="lf-line-inner lf-stagger-3">
                  Empower Your{' '}
                  <span className="lf-word-slot" aria-live="polite">
                    <span key={HERO_WORDS[wordIdx]} className="lf-word-flip">
                      {HERO_WORDS[wordIdx]}
                    </span>
                  </span>
                </span>
              </span>
            </h1>

            <p className="lf-hero__sub lf-stagger-4">
              From instant branded shortening to real-time click analytics — manage every link
              seamlessly and turn every click into measurable momentum.
            </p>

            {/* Quick-start capsule form */}
            <form className="lf-hero__form lf-stagger-5" onSubmit={handleHeroSubmit}>
              <input
                type="text"
                className="lf-hero__input"
                placeholder="Paste a long URL to preview, or enter your work email…"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                aria-label="Paste URL or work email"
              />
              <button type="submit" className="lf-hero__submit">
                Get started
              </button>
            </form>

            {previewShort && (
              <div className="lf-hero__preview-bar anim-fadeInUp">
                <span className="lf-hero__preview-label">Preview link:</span>
                <span className="lf-hero__preview-url mono">{previewShort}</span>
                <button type="button" className="lf-hero__preview-copy" onClick={handleCopyPreview}>
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <Link to={ROUTES.REGISTER} className="lf-hero__preview-claim">
                  Claim free →
                </Link>
              </div>
            )}
          </div>

          {/* ── Floating Dashboard Mockup Preview ── */}
          <div className="lf-mockup-stage lf-stagger-5">
            <div className="lf-mockup">
              <div className="lf-mockup__topbar">
                <div className="lf-mockup__dots">
                  <span /><span /><span />
                </div>
                <div className="lf-mockup__addr mono">app.linkflow.io/dashboard</div>
                <div className="lf-mockup__status">
                  <span className="lf-mockup__status-dot" /> Live
                </div>
              </div>

              <div className="lf-mockup__body">
                {/* Mini sidebar */}
                <div className="lf-mockup__sidebar">
                  <div className="lf-mockup__brand-mini">
                    <BrandLogo size={20} variant="dark" />
                    <strong>LinkFlow</strong>
                  </div>
                  <div className="lf-mockup__nav-item lf-mockup__nav-item--active">Dashboard</div>
                  <div className="lf-mockup__nav-item">URL Manager</div>
                  <div className="lf-mockup__nav-item">Analytics</div>
                  <div className="lf-mockup__nav-item">QR Studio</div>
                  <div className="lf-mockup__nav-item">Settings</div>
                </div>

                {/* Mini colorful dashboard preview */}
                <div className="lf-mockup__main">
                  <div className="lf-mockup__kpi-row">
                    <div className="lf-mockup__kpi">
                      <span>Total Clicks</span>
                      <strong>284,920</strong>
                      <em className="lf-mk-up">+18.4%</em>
                    </div>
                    <div className="lf-mockup__kpi">
                      <span>Active Links</span>
                      <strong>1,482</strong>
                      <em className="lf-mk-teal">99.9% up</em>
                    </div>
                    <div className="lf-mockup__kpi">
                      <span>Avg. CTR</span>
                      <strong>14.8%</strong>
                      <em className="lf-mk-orange">Peak 4PM</em>
                    </div>
                  </div>

                  <div className="lf-mockup__charts">
                    <div className="lf-mockup__card">
                      <div className="lf-mockup__card-title">Clicks by Campaign</div>
                      <div className="lf-mockup__bars">
                        <div className="lf-mk-bar"><i style={{ height: '78%', background: '#115e67' }} /><span>Web</span></div>
                        <div className="lf-mk-bar"><i style={{ height: '94%', background: '#f26522' }} /><span>Launch</span></div>
                        <div className="lf-mk-bar"><i style={{ height: '62%', background: '#115e67' }} /><span>Social</span></div>
                        <div className="lf-mk-bar"><i style={{ height: '48%', background: '#16a34a' }} /><span>Email</span></div>
                        <div className="lf-mk-bar"><i style={{ height: '82%', background: '#115e67' }} /><span>QR</span></div>
                      </div>
                    </div>

                    <div className="lf-mockup__card">
                      <div className="lf-mockup__card-title">Traffic Split</div>
                      <div className="lf-mockup__ring-wrap">
                        <svg viewBox="0 0 80 80" className="lf-mockup__ring">
                          <circle cx="40" cy="40" r="28" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                          <circle cx="40" cy="40" r="28" fill="none" stroke="#f26522" strokeWidth="10" strokeDasharray="78 176" strokeLinecap="round" transform="rotate(-90 40 40)" />
                          <circle cx="40" cy="40" r="28" fill="none" stroke="#115e67" strokeWidth="10" strokeDasharray="52 176" strokeDashoffset="-82" strokeLinecap="round" transform="rotate(-90 40 40)" />
                          <circle cx="40" cy="40" r="28" fill="none" stroke="#16a34a" strokeWidth="10" strokeDasharray="34 176" strokeDashoffset="-138" strokeLinecap="round" transform="rotate(-90 40 40)" />
                        </svg>
                        <div className="lf-mockup__legend">
                          <span><b style={{ background: '#f26522' }} />Direct 44%</span>
                          <span><b style={{ background: '#115e67' }} />Social 32%</span>
                          <span><b style={{ background: '#16a34a' }} />QR 24%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Monochrome Metrics Strip ── */}
      <section className="lf-metrics lf-reveal">
        <div className="lf-container lf-metrics__grid">
          {[
            { value: '50M+', label: 'Links Shortened' },
            { value: '99.9%', label: 'Redirect Uptime' },
            { value: '2.4B+', label: 'Clicks Tracked' },
            { value: '180+', label: 'Countries Reached' },
          ].map((m) => (
            <div key={m.label} className="lf-metrics__item">
              <span className="lf-metrics__val">{m.value}</span>
              <span className="lf-metrics__lbl">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Kinetic Monochrome Ticker Strip ── */}
      <div className="lf-marquee" aria-hidden="true">
        <div className="lf-marquee__track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="lf-marquee__item">
              {text}
              <i className="lf-marquee__dot" />
            </span>
          ))}
        </div>
      </div>

      {/* ── Features Bento Grid (Click any box → turns Black, others stay White!) ── */}
      <section id="features" className="lf-section">
        <div className="lf-container">
          <div className="lf-section__head lf-reveal">
            <span className="lf-eyebrow">WHY CHOOSE LINKFLOW</span>
            <h2 className="lf-section__title">Powerful Features to Simplify Your Workflow</h2>
            <p className="lf-section__hint">Click any box below to highlight it</p>
          </div>

          <div className="lf-bento-top lf-reveal">
            {/* Box 0 */}
            <article
              role="button"
              tabIndex={0}
              aria-pressed={activeFeature === 0}
              onClick={() => setActiveFeature(0)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActiveFeature(0))}
              className={`lf-bento-card lf-invert-box ${activeFeature === 0 ? 'is-black' : ''}`}
            >
              <div className="lf-box-top-meta">
                <span className="lf-box-index mono">01</span>
                <span className="lf-box-state">{activeFeature === 0 ? 'Selected' : 'Click to focus'}</span>
              </div>
              <h3>Instant Link Automation</h3>
              <p>Shorten long campaign URLs in milliseconds with cryptographically unique codes or memorable custom slugs.</p>
              <div className="lf-bento-visual">
                <svg viewBox="0 0 220 110" fill="none" className="lf-mono-svg">
                  <rect x="18" y="40" width="54" height="30" rx="8" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M35 55h20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M72 55h34" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="114" cy="55" r="14" fill="currentColor" />
                  <path d="M111 55h6M114 52v6" stroke={activeFeature === 0 ? '#0a0a0a' : '#ffffff'} strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M128 55c14 0 14-24 28-24h10" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M128 55c14 0 14 24 28 24h10" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
                  <rect x="166" y="19" width="36" height="24" rx="6" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="166" y="67" width="36" height="24" rx="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
                </svg>
              </div>
            </article>

            {/* Box 1 */}
            <article
              role="button"
              tabIndex={0}
              aria-pressed={activeFeature === 1}
              onClick={() => setActiveFeature(1)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActiveFeature(1))}
              className={`lf-bento-card lf-invert-box ${activeFeature === 1 ? 'is-black' : ''}`}
            >
              <div className="lf-box-top-meta">
                <span className="lf-box-index mono">02</span>
                <span className="lf-box-state">{activeFeature === 1 ? 'Selected' : 'Click to focus'}</span>
              </div>
              <h3>Real-Time Status Control</h3>
              <p>Pause, reactivate, or update destination URLs on the fly without ever breaking printed QR codes or shared posts.</p>
              <div className="lf-bento-visual">
                <div className="lf-mini-stack">
                  <div className="lf-mini-pill">
                    <span className="lf-mini-dot lf-mini-dot--active" />
                    <span className="mono">/launch-26</span>
                    <em>Active</em>
                  </div>
                  <div className="lf-mini-pill">
                    <span className="lf-mini-dot lf-mini-dot--active" />
                    <span className="mono">/docs-api</span>
                    <em>Active</em>
                  </div>
                  <div className="lf-mini-pill lf-mini-pill--muted">
                    <span className="lf-mini-dot" />
                    <span className="mono">/promo-q1</span>
                    <em>Paused</em>
                  </div>
                </div>
              </div>
            </article>

            {/* Box 2 */}
            <article
              role="button"
              tabIndex={0}
              aria-pressed={activeFeature === 2}
              onClick={() => setActiveFeature(2)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActiveFeature(2))}
              className={`lf-bento-card lf-invert-box ${activeFeature === 2 ? 'is-black' : ''}`}
            >
              <div className="lf-box-top-meta">
                <span className="lf-box-index mono">03</span>
                <span className="lf-box-state">{activeFeature === 2 ? 'Selected' : 'Click to focus'}</span>
              </div>
              <h3>Customizable Dashboard</h3>
              <p>Switch seamlessly between 5 vibrant colorful dashboard themes, dark mode, and sidebar layouts tailored to you.</p>
              <div className="lf-bento-visual">
                <div className="lf-theme-preview-pills">
                  <div className="lf-tp-box">
                    <span />
                    <strong>Themes</strong>
                  </div>
                  <div className="lf-tp-dots">
                    <i style={{ opacity: 1 }} />
                    <i style={{ opacity: 0.7 }} />
                    <i style={{ opacity: 0.45 }} />
                    <i style={{ opacity: 0.25 }} />
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="lf-bento-bottom lf-reveal">
            {/* Box 3 */}
            <article
              role="button"
              tabIndex={0}
              aria-pressed={activeFeature === 3}
              onClick={() => setActiveFeature(3)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActiveFeature(3))}
              className={`lf-bento-card lf-bento-card--wide lf-invert-box ${activeFeature === 3 ? 'is-black' : ''}`}
            >
              <div className="lf-box-top-meta">
                <span className="lf-box-index mono">04</span>
                <span className="lf-box-state">{activeFeature === 3 ? 'Selected' : 'Click to focus'}</span>
              </div>
              <h3>Comprehensive Click Analytics</h3>
              <p>Track total clicks, top-performing short links, and daily velocity at a glance with zero third-party scripts.</p>
              <div className="lf-bento-visual lf-bento-visual--bars">
                {[
                  { day: 'Mon', h: 42 },
                  { day: 'Tue', h: 64 },
                  { day: 'Wed', h: 52 },
                  { day: 'Thu', h: 80 },
                  { day: 'Fri', h: 96, peak: true },
                  { day: 'Sat', h: 68 },
                  { day: 'Sun', h: 74 },
                ].map((bar) => (
                  <div key={bar.day} className="lf-bento-bar-col">
                    <div className="lf-bento-bar-track">
                      <span
                        className={`lf-bento-bar-fill ${bar.peak ? 'is-peak' : ''}`}
                        style={{ height: `${bar.h}%` }}
                      />
                    </div>
                    <span className="lf-bento-bar-day mono">{bar.day}</span>
                  </div>
                ))}
              </div>
            </article>

            {/* Box 4 */}
            <article
              role="button"
              tabIndex={0}
              aria-pressed={activeFeature === 4}
              onClick={() => setActiveFeature(4)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActiveFeature(4))}
              className={`lf-bento-card lf-bento-card--wide lf-invert-box ${activeFeature === 4 ? 'is-black' : ''}`}
            >
              <div className="lf-box-top-meta">
                <span className="lf-box-index mono">05</span>
                <span className="lf-box-state">{activeFeature === 4 ? 'Selected' : 'Click to focus'}</span>
              </div>
              <h3>Seamless QR &amp; API Workflows</h3>
              <p>Connect LinkFlow to your stack via clean REST endpoints, Google OAuth, and one-click SVG/PNG QR exports.</p>
              <div className="lf-bento-visual lf-bento-visual--nodes">
                <div className="lf-node-row">
                  <span className="lf-node-chip">REST API</span>
                  <span className="lf-node-line" />
                  <span className="lf-node-chip lf-node-chip--solid">LinkFlow Engine</span>
                  <span className="lf-node-line" />
                  <span className="lf-node-chip">QR &amp; 302 Edge</span>
                </div>
                <div className="lf-node-subrow">
                  <span>JWT + 2FA Auth</span>
                  <span>PostgreSQL</span>
                  <span>Custom Slugs</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── Obsidian Black 3-Column Highlight Band ── */}
      <section className="lf-dark-band lf-reveal">
        <div className="lf-container lf-dark-band__grid">
          <div className="lf-dark-band__col">
            <span className="lf-dark-band__num">&lt;10ms</span>
            <h3>Redirect Speed</h3>
            <p>Indexed lookup paths and lightweight 302 responses get every visitor to their destination immediately.</p>
            <Link to={ROUTES.REGISTER} className="lf-dark-band__link">See how it works →</Link>
          </div>
          <div className="lf-dark-band__col">
            <span className="lf-dark-band__num">+34%</span>
            <h3>Higher Click-Through</h3>
            <p>Clean, custom-branded slugs inspire trust and lift click-through rates across social, email, and print.</p>
            <Link to={ROUTES.REGISTER} className="lf-dark-band__link">Create branded links →</Link>
          </div>
          <div className="lf-dark-band__col">
            <span className="lf-dark-band__num">100%</span>
            <h3>Account Control</h3>
            <p>Full link ownership with instant pausing, editing, QR downloads, and two-factor authentication built in.</p>
            <Link to={ROUTES.REGISTER} className="lf-dark-band__link">Explore security →</Link>
          </div>
        </div>
      </section>

      {/* ── Split 2x2 Solutions Grid (Click any box → Black, others White!) ── */}
      <section id="solutions" className="lf-section lf-solutions-wrap">
        <div className="lf-container lf-solutions lf-reveal">
          <div className="lf-solutions__left">
            <h2>
              Want to boost your
              <br />
              link performance?
              <br />
              Solution is here.
            </h2>
            <p>
              Click any pillar on the right to inspect how LinkFlow simplifies link management,
              sharpens campaign visibility, and scales with your team.
            </p>
            <Link to={ROUTES.REGISTER} className="lf-circle-cta" aria-label="Get started with LinkFlow">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </Link>
          </div>

          <div className="lf-solutions__grid">
            {SOLUTIONS.map((s, idx) => {
              const isSelected = activeSolution === idx;
              return (
                <button
                  key={s.num}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveSolution(idx)}
                  className={`lf-solution-cell lf-invert-box ${isSelected ? 'is-black' : ''}`}
                >
                  <div className="lf-solution-cell__head">
                    <span className="lf-solution-cell__num mono">{s.num}</span>
                    <span className="lf-solution-cell__dot" aria-hidden="true" />
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Testimonials Obsidian Card ── */}
      <section id="testimonials" className="lf-section lf-section--tight">
        <div className="lf-container lf-reveal">
          <div className="lf-testimonial-box">
            <div className="lf-testimonial-box__top">
              <span className="lf-eyebrow lf-eyebrow--light">TESTIMONIALS</span>
              <div className="lf-testimonial-box__controls">
                <button type="button" onClick={prevTestimonial} aria-label="Previous testimonial">
                  ←
                </button>
                <button type="button" onClick={nextTestimonial} aria-label="Next testimonial">
                  →
                </button>
              </div>
            </div>

            <div className="lf-testimonial-box__body">
              <div className="lf-quote-mark" aria-hidden="true">“</div>
              <div key={testimonialIdx} className="lf-testimonial-box__text lf-quote-fade">
                <blockquote>{currentTestimonial.quote}</blockquote>
                <div className="lf-testimonial-box__author">
                  <strong>{currentTestimonial.author}</strong>
                  <span>{currentTestimonial.role}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing Section (Click any plan box → turns Black, others White!) ── */}
      <section id="pricing" className="lf-section">
        <div className="lf-container">
          <div className="lf-section__head lf-reveal">
            <h2 className="lf-section__title">Choose your plan</h2>
            <p className="lf-section__sub">Click any plan card to select it. Start free with no credit card required.</p>

            <div className="lf-billing-toggle" role="tablist">
              <button
                type="button"
                className={billing === 'monthly' ? 'is-active' : ''}
                onClick={() => setBilling('monthly')}
              >
                Monthly
              </button>
              <button
                type="button"
                className={billing === 'yearly' ? 'is-active' : ''}
                onClick={() => setBilling('yearly')}
              >
                Yearly <em>-20%</em>
              </button>
            </div>
          </div>

          <div className="lf-pricing-grid lf-reveal">
            {PRICING_PLANS.map((plan) => {
              const isSelected = activePlan === plan.id;
              return (
                <div
                  key={plan.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() => setActivePlan(plan.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActivePlan(plan.id))}
                  className={`lf-price-card lf-invert-box ${isSelected ? 'is-black lf-price-card--featured' : ''}`}
                >
                  <div className="lf-price-card__top-row">
                    <span className="lf-price-card__tier">{plan.tier}</span>
                    {plan.tag && <span className="lf-price-card__tag">{plan.tag}</span>}
                  </div>
                  <div className="lf-price-card__amount">
                    <strong>{billing === 'monthly' ? plan.monthly : plan.yearly}</strong>
                    <span>/month</span>
                  </div>
                  <p className="lf-price-card__desc">{plan.desc}</p>
                  <Link
                    to={ROUTES.REGISTER}
                    onClick={(e) => e.stopPropagation()}
                    className={`lf-price-card__btn ${isSelected ? 'lf-price-card__btn--light' : ''}`}
                  >
                    {plan.cta}
                  </Link>
                  <ul className="lf-price-card__list">
                    {plan.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Q&A Section (Click question box → turns Black & expands, others stay White!) ── */}
      <section id="faq" className="lf-section lf-faq-section">
        <div className="lf-container">
          <div className="lf-faq-layout lf-reveal">
            <div className="lf-faq-intro">
              <span className="lf-eyebrow">Q&amp;A</span>
              <h2 className="lf-section__title">Questions &amp; Answers</h2>
              <p className="lf-faq-intro__sub">
                Everything you need to know about shortening links, customizing dashboard themes,
                QR codes, and account security. Click any question to reveal its answer.
              </p>
              <Link to={ROUTES.REGISTER} className="lf-faq-intro__cta">
                Try LinkFlow free →
              </Link>
            </div>

            <div className="lf-faq-list" role="region" aria-label="Frequently Asked Questions">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`lf-faq-item lf-invert-box ${isOpen ? 'is-black is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="lf-faq-item__trigger"
                      aria-expanded={isOpen}
                      onClick={() => setActiveFaq(isOpen ? -1 : idx)}
                    >
                      <span className="lf-faq-item__num mono">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="lf-faq-item__q">{item.q}</span>
                      <span className="lf-faq-item__plus" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                      </span>
                    </button>

                    <div className="lf-faq-item__collapse">
                      <div className="lf-faq-item__answer">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA + Clean Black Footer ── */}
      <footer className="lf-footer">
        <div className="lf-container">
          <div className="lf-footer__cta lf-reveal">
            <div>
              <h2>Ready to Transform Your Link Workflow?</h2>
              <p>Create your free LinkFlow workspace in under 30 seconds.</p>
            </div>
            <div className="lf-footer__cta-btns">
              <Link to={ROUTES.REGISTER} className="lf-footer__btn-white">
                Start free now
              </Link>
              <Link to={ROUTES.LOGIN} className="lf-footer__btn-outline">
                Sign in
              </Link>
            </div>
          </div>

          <div className="lf-footer__bottom">
            <div className="lf-footer__brand">
              <span className="lf-footer__brand-row">
                <BrandLogo size={30} variant="light" />
                LinkFlow
              </span>
              <p>Minimal speed on the outside. Rich, colorful intelligence inside.</p>
            </div>

            <div className="lf-footer__cols">
              <div>
                <h4>Product</h4>
                <a href="#features">Features</a>
                <a href="#solutions">Solutions</a>
                <a href="#pricing">Pricing</a>
                <a href="#faq">Q&amp;A</a>
              </div>
              <div>
                <h4>Account</h4>
                <Link to={ROUTES.LOGIN}>Log in</Link>
                <Link to={ROUTES.REGISTER}>Create account</Link>
                <Link to={ROUTES.FORGOT_PASSWORD}>Reset password</Link>
              </div>
              <div>
                <h4>Resources</h4>
                <a href="#testimonials">Customers</a>
                <a href="#features">QR Studio</a>
                <a href="#solutions">2FA Security</a>
              </div>
            </div>
          </div>

          <div className="lf-footer__copy">
            <span>© {new Date().getFullYear()} LinkFlow. All rights reserved.</span>
            <span>Engineered with precision.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
