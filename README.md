# SaaS Analytics Dashboard

A full-stack SaaS subscription analytics platform built with **Angular 17**, **Node.js/Express**, and **Firebase Realtime Database**.

---

## Tech Stack

| Layer     | Technology                                        |
|-----------|---------------------------------------------------|
| Frontend  | Angular 17, TypeScript, SCSS, RxJS               |
| Backend   | Node.js 20, Express 4, TypeScript                 |
| Database  | Firebase Realtime Database                        |
| Auth      | Firebase Authentication (JWT)                    |
| Testing   | Jasmine/Karma (unit), Jest (backend), Cypress (e2e) |
| CI/CD     | GitHub Actions → Firebase Hosting                 |
| Security  | Helmet, CORS, Rate Limiting, Input Validation     |

---

## Project Structure

```
saas-analytics-dashboard/
├── frontend/                  # Angular 17 SPA
│   ├── src/app/
│   │   ├── core/              # Auth service, guards, interceptors
│   │   ├── features/          # Dashboard, Subscriptions, Auth, Shell
│   │   └── models/            # TypeScript interfaces
│   └── cypress/               # E2E tests
├── backend/                   # Node.js/Express API
│   └── src/
│       ├── config/            # Firebase Admin init
│       ├── middleware/         # Auth, validation, error handling
│       ├── models/            # TypeScript types
│       ├── routes/            # REST endpoints
│       ├── services/          # Business logic (Firebase queries)
│       └── tests/             # Jest integration tests
├── firebase/
│   └── database.rules.json    # Firebase Security Rules
├── firebase.json              # Firebase Hosting config
└── .github/workflows/         # CI/CD pipeline
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- Firebase project with Realtime Database enabled
- Angular CLI 17: `npm install -g @angular/cli@17`

### 1. Clone & install

```bash
git clone https://github.com/Lordrich-hub/saas-analytics-dashboard.git
cd saas-analytics-dashboard
npm install           # root (concurrently)
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Backend

```bash
cp backend/.env.example backend/.env
# Fill in your Firebase service account credentials
```

### 3. Configure Frontend

Edit `frontend/src/environments/environment.ts` with your Firebase web app config.

### 4. Run in development

```bash
npm run dev           # starts both frontend (port 4200) and backend (port 3000)
```

---

## API Reference

Base URL: `http://localhost:3000/api/v1`

All endpoints except `GET /plans` and `GET /health` require a Firebase ID token:
```
Authorization: Bearer <firebase-id-token>
```

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| GET    | /health                           | Health check                   |
| GET    | /plans                            | List active plans (public)     |
| GET    | /metrics/dashboard                | KPI metrics (admin/member)     |
| GET    | /metrics/revenue?months=6        | Revenue history                |
| GET    | /subscriptions                    | List subscriptions (paginated) |
| POST   | /subscriptions                    | Create subscription            |
| PATCH  | /subscriptions/:id/status        | Update status                  |
| DELETE | /subscriptions/:id               | Delete subscription            |
| GET    | /users                            | List users (admin only)        |
| POST   | /users                            | Create user (admin only)       |
| PATCH  | /users/:id                        | Update user                    |

---

## Testing

```bash
# Backend unit tests (Jest)
cd backend && npm test

# Frontend unit tests (Jasmine/Karma)
cd frontend && npm test -- --watch=false

# E2E tests (Cypress)
cd frontend && npm run e2e:open
```

---

## Firebase Security Rules

Rules are in `firebase/database.rules.json`. Key rules:
- **Users**: readable by owner or admin, writable by admin only
- **Subscriptions**: admin-only read/write
- **Plans**: publicly readable, admin-only write
- All fields validated (type, length, enum values)

Deploy rules: `firebase deploy --only database`

---

## CI/CD

GitHub Actions pipeline (`.github/workflows/ci-cd.yml`):
1. **Backend**: lint + Jest tests
2. **Frontend**: lint + Karma tests  
3. **E2E**: Cypress against built frontend
4. **Deploy**: Firebase Hosting (main branch only)

Required GitHub Secrets:
- `FIREBASE_SERVICE_ACCOUNT` — Firebase service account JSON
- `FIREBASE_PROJECT_ID` — your project ID

---

## Security

- **Helmet** — HTTP security headers
- **CORS** — allowlist-based origin control
- **Rate limiting** — 100 req/15min per IP
- **Input validation** — `express-validator` on all mutation endpoints
- **Authentication** — Firebase ID token verification on every protected route
- **Authorization** — Role-based (`admin`, `member`, `viewer`) with `requireRole` middleware
- **Body size limit** — 10kb max request body
- **Firebase rules** — server-side enforcement at the database layer
