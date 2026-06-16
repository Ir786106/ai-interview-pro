# HireReady PK — Phase 1 Foundation

**HireReady PK** — *Train Like You're Already Hired*

Pakistan's AI-powered interview preparation platform. Phase 1 delivers the monorepo foundation, auth, company database, and Quiz + Aptitude stages.

## What's included (Phase 1)

- **Monorepo**: pnpm workspaces + Turborepo (`apps/web`, `apps/api`, `packages/*`)
- **Next.js 14** frontend with Tailwind, dark theme, landing page, auth, dashboard
- **Express + TypeScript** API with MongoDB, JWT (access + refresh), Redis caching
- **52 Pakistani tech companies** seeded (Systems Limited, i2c, Arbisoft, Motive, etc.)
- **Quiz stage** — AI-generated MCQs via Gemini (fallback question bank without API key)
- **Aptitude stage** — Pro subscription (15 questions, logical/quantitative/verbal)
- **GitHub Actions** CI — typecheck + API health check

## Quick start

### Prerequisites

- Node.js 20+
- pnpm 9 (`npm install -g pnpm`)
- MongoDB (local or Atlas)
- Optional: Redis, Gemini API key

### Setup

```powershell
cd "D:\web project\ai-interview-mern"

# Copy environment files
copy .env.example apps\api\.env
copy apps\web\.env.example apps\web\.env.local

# Install dependencies
pnpm install

# Build shared packages
pnpm --filter @hireready/shared-types build
pnpm --filter @hireready/shared-utils build

# Seed companies (requires MongoDB)
pnpm seed

# Run dev (API + Web)
pnpm dev
```

- **Web**: http://localhost:3000
- **API**: http://localhost:5000/api/health

### Docker

```powershell
docker compose up --build
```

## Project structure

```
hireready-pk/
├── apps/
│   ├── web/          # Next.js 14 frontend
│   └── api/          # Express TypeScript backend
├── packages/
│   ├── shared-types/ # Zod schemas + TypeScript types
│   └── shared-utils/ # Validators, constants, formatters
├── docker-compose.yml
└── .github/workflows/test.yml
```

## API routes (Phase 1)

| Route | Description |
|-------|-------------|
| `POST /api/auth/register` | Register candidate |
| `POST /api/auth/login` | Login → access + refresh tokens |
| `POST /api/auth/refresh` | Refresh access token |
| `GET /api/companies` | List all companies |
| `POST /api/sessions/start` | Start interview session |
| `POST /api/quiz/generate` | Generate MCQ questions (Gemini) |
| `POST /api/aptitude/generate` | Generate aptitude test (Pro) |

## Environment variables

See `.env.example` for the full list. Minimum for local dev:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/hireready-pk
JWT_SECRET=your_32_char_secret_here
JWT_REFRESH_SECRET=your_different_32_char_secret
GEMINI_API_KEY=          # Optional — uses fallback questions without it
```

## Legacy MERN app

The original `frontend/` and `backend/` folders (Vite + Ollama) remain for reference. The new platform lives in `apps/web` and `apps/api`.

## Next phases

- **Phase 2**: Written stage (Monaco editor), Groq code evaluation, ML service
- **Phase 3**: Video interview, MediaPipe, speech APIs
- **Phase 4**: Full ML integration (15 models)
- **Phase 5**: HR stage, reports, analytics dashboard
- **Phase 6**: Subscriptions, JazzCash/Stripe payments
- **Phase 7**: PWA, Urdu i18n, production deploy

---

Built for Pakistan's tech community 🇵🇰
