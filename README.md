<div align="center">
  <img src="precision-flow/src/assets/logo.png" alt="LinkFlow Logo" width="84" />
  <h1>LinkFlow</h1>
  <p><strong>Minimal Black &amp; White Public Experience. Vibrant Colorful Themeable Dashboard Inside.</strong></p>
  <p>A full-stack URL shortener with real-time analytics, custom slugs, instant QR codes, Google OAuth, and Two-Factor Authentication (2FA).</p>

  <p>
    <a href="https://github.com/Payal-20-06/LinkFlow-/actions/workflows/deploy.yml">
      <img src="https://github.com/Payal-20-06/LinkFlow-/actions/workflows/deploy.yml/badge.svg" alt="CI/CD Pipeline" />
    </a>
    <img src="https://img.shields.io/badge/Frontend-React%2019-0A0A0A?style=flat&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Backend-FastAPI-115E67?style=flat&logo=fastapi" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Database-PostgreSQL%20%7C%20SQLite-F26522?style=flat&logo=postgresql" alt="PostgreSQL" />
  </p>

  <p>
    <a href="https://linkflow-app.vercel.app"><strong>Live Frontend (Vercel)</strong></a> &nbsp;·&nbsp;
    <a href="https://linkflow-backend-x02k.onrender.com/health"><strong>Backend Health (Render)</strong></a> &nbsp;·&nbsp;
    <a href="#-quick-start-local-development"><strong>Quick Start</strong></a> &nbsp;·&nbsp;
    <a href="#-system--cicd-workflow"><strong>Workflow</strong></a>
  </p>
</div>

---

## Screenshots

### 1. Minimal Black & White Landing Page
Architectural monochrome landing page with kinetic rotating hero typography, click-to-invert black & white feature/solution/pricing cards, rounded bar chart visuals, and an interactive Q&A accordion.

<div align="center">
  <img src="docs/landing-screenshot.png" alt="LinkFlow Minimal Black & White Landing Page" width="900" />
</div>

### 2. Colorful Themeable Dashboard
Rich analytics workspace with **5 live color themes** (*Sunset Coral*, *Ocean Electric*, *Royal Berry*, *Emerald Mint*, and *Midnight Neon* dark mode), **3 sidebar styles**, rounded bar charts, link health dot-matrix, quick actions, and QR studio.

<div align="center">
  <img src="docs/frontend-screenshot.png" alt="LinkFlow Colorful Dashboard" width="900" />
</div>

### 3. FastAPI Swagger API Documentation
Production REST API under `/api/v1` with JWT authentication, TOTP 2FA, Google OAuth, rate limiting, and atomic click tracking.

<div align="center">
  <img src="docs/backend-screenshot.png" alt="LinkFlow FastAPI Swagger Docs" width="900" />
</div>

---

## System & CI/CD Workflow

### Application Request Flow
```mermaid
flowchart LR
    U[User / Browser] --> FE["React Frontend (Vercel)"]
    FE -- "HTTPS /api/v1 + JWT" --> API["FastAPI Backend (Render)"]
    API -- "Verify ID Token" --> G["Google OAuth"]
    API -- "ORM + Alembic" --> DB[("PostgreSQL / SQLite")]
    API -- "SMTP Reset Link" --> MAIL["Email Service"]
    U -- "GET /{short_code}" --> API
    API -- "Atomic Click +1 & 302 Redirect" --> DEST["Destination URL"]
```

### CI/CD & Deployment Workflow
```mermaid
flowchart TD
    PUSH["git push origin main"] --> CI["GitHub Actions CI/CD"]
    subgraph CI ["GitHub Actions (.github/workflows/deploy.yml)"]
      BT["Backend Job: pip install -> alembic upgrade head -> pytest"]
      FB["Frontend Job: npm ci -> CI=true npm run build"]
      DP["Docker Publish (optional when Docker secrets set)"]
      BT --> DP
      FB --> DP
    end
    PUSH --> VERCEL["Vercel Auto-Deploy (precision-flow/)"]
    PUSH --> RENDER["Render Auto-Deploy (start.sh -> alembic upgrade head -> uvicorn)"]
```

---

## Key Features

- **Minimal Black & White Public UI:** Editorial monochrome landing & auth screens with masked headline reveal, rotating hero keywords, interactive click-to-invert cards, and expandable Q&A section.
- **Colorful Customizable Dashboard:** Built-in **Theme Customizer** with 5 vibrant presets, Light/Dark toggle, 3 sidebar styles (*Clean White*, *Deep Ink*, *Color Tinted*), and Comfortable/Compact density — persisted in `localStorage`.
- **Smart URL Management:** Instant shortening with cryptographically secure random codes or custom slugs, pause/resume toggle, inline editing, pagination, and search.
- **Visual Analytics & Bar Charts:** Real-time aggregated KPIs, rounded capsule performance bar charts, grouped click vs. unique visitor bar charts, active link ratio dot-matrix, and activity matrix.
- **QR Code Studio:** Automatic downloadable QR codes for every shortened URL.
- **Enterprise Authentication & Security:** Email/password with bcrypt, Google OAuth 2.0, password reset via email token, and full authenticator-app **2FA (TOTP)**.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, React Router v7, Recharts, Axios, `qrcode.react`, Custom CSS Design Tokens |
| **Backend** | FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, PyOTP, SlowAPI, Google Auth |
| **Database** | PostgreSQL 15 (Production on Render), SQLite WAL (Local Dev) |
| **DevOps & CI** | GitHub Actions, Vercel, Render Blueprint (`render.yaml`), Docker & Docker Compose |

---

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd Backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env: set SECRET_KEY and DATABASE_URL=sqlite:///./linkflow.db

alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Base URL: `http://127.0.0.1:8000/api/v1`
- Swagger UI (when `DEBUG=true`): `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 2. Frontend Setup
```bash
cd precision-flow
npm install
npm start
```
- Local App URL: `http://localhost:3000`

### 3. Run Tests
```bash
# Backend unit & 2FA flow tests
cd Backend
pytest -v

# Frontend strict production build
cd precision-flow
CI=true npm run build
```

---

## Deployment (Render + Vercel)

| Variable | Service | Example / Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Render | PostgreSQL connection string (`postgres://` auto-normalized to `postgresql://`) |
| `SECRET_KEY` | Render | Strong random JWT signing key |
| `CORS_ORIGINS` | Render | `["https://linkflow-app.vercel.app"]` |
| `FRONTEND_URL` | Render | `https://linkflow-app.vercel.app` (used for 404 redirects & password reset links) |
| `GOOGLE_CLIENT_ID` | Render | Google OAuth Web Client ID |
| `SMTP_USER` / `SMTP_PASSWORD` | Render | Optional SMTP credentials for password reset emails |
| `REACT_APP_API_URL` | Vercel | `https://linkflow-backend-x02k.onrender.com/api/v1` |
| `REACT_APP_GOOGLE_CLIENT_ID` | Vercel | Google OAuth Web Client ID |

> **Note:** On Render's Free Tier, PostgreSQL databases expire after 30 days. Check `/health` — it verifies live DB connectivity and returns `{"status":"ok","database":"connected"}`.

---

## Project Structure

```text
LinkFlow-/
├── .github/workflows/deploy.yml   # GitHub Actions CI/CD (migrations, pytest, React build)
├── Backend/
│   ├── alembic/versions/          # Idempotent DB migrations (0001_initial -> 0002_fix_totp_secret_column)
│   ├── app/
│   │   ├── auth/                  # JWT & bcrypt hashing
│   │   ├── dependencies/          # get_current_user OAuth2 dependency
│   │   ├── models/                # SQLAlchemy User & URL models
│   │   ├── routes/                # auth, urls, analytics, users endpoints
│   │   ├── schemas/               # Pydantic v2 validation schemas
│   │   └── services/              # Auth, URL, analytics, SMTP email services
│   └── tests/                     # Pytest suite (auth, 2FA, health, redirects)
├── precision-flow/
│   ├── public/                    # Favicon, PWA manifest, fonts
│   └── src/
│       ├── assets/                # Transparent dark & light LinkFlow logos
│       ├── components/            # BrandLogo, Sidebar, Navbar, ThemeCustomizer, Charts, Modals
│       ├── context/               # AuthContext, ThemeContext, ToastContext
│       ├── layouts/               # Minimal B&W AuthLayout, Colorful DashboardLayout
│       └── pages/                 # Landing, Auth, Dashboard, URLs, Analytics, Settings, Profile
├── docs/                          # Live README screenshots
├── render.yaml                    # Render Blueprint config
└── start.sh                       # Production startup script (Alembic + Uvicorn)
```

---

## License

This project is open-source and available under the MIT License.
