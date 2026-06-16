# 🇵🇰 HireReady PK — AI Interview Pro

> **Train Like You're Already Hired**

Pakistan's most advanced AI-powered interview preparation platform. Built to help Pakistani developers, engineers, and tech professionals ace interviews at top local and international companies.

[![TypeScript](https://img.shields.io/badge/TypeScript-74.8%25-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green?style=flat-square&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-brightgreen?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=flat-square&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Project History](#-project-history)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
  - [Frontend](#frontend)
  - [Backend](#backend)
  - [AI & ML Models](#ai--ml-models)
  - [DevOps & Infrastructure](#devops--infrastructure)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Setup](#local-setup)
  - [Docker Setup](#docker-setup)
- [API Reference](#-api-reference)
- [Environment Variables](#-environment-variables)
- [Interview Stages](#-interview-stages)
- [Pakistani Companies Database](#-pakistani-companies-database)
- [Roadmap](#-roadmap)
- [Benefits](#-benefits)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 About the Project

**HireReady PK** (also known as **AI Interview Pro**) is a full-stack, AI-powered interview simulation platform specifically designed for Pakistan's tech community. It simulates real-world job interviews using cutting-edge AI models to help candidates build confidence, sharpen communication skills, and prepare for technical and behavioral interview rounds.

The platform covers a complete interview pipeline — from MCQ quizzes and aptitude tests to live coding challenges, video interviews with facial analysis, and AI-evaluated answers — making it a one-stop solution for interview preparation.

---

## 📜 Project History

| Version | Phase | Description |
|---------|-------|-------------|
| **v0.1.0** | Phase 1 (Current) | Monorepo foundation, authentication system, company database, Quiz & Aptitude stages with Gemini AI |
| **v0.2.0** | Phase 2 (Planned) | Written/coding stage with Monaco Editor, Groq code evaluation, ML microservice |
| **v0.3.0** | Phase 3 (Planned) | Video interview stage, MediaPipe pose & face detection, speech-to-text APIs |
| **v0.4.0** | Phase 4 (Planned) | Full ML integration with 15 specialized AI/ML models |
| **v0.5.0** | Phase 5 (Planned) | HR interview stage, performance reports, analytics dashboard |
| **v0.6.0** | Phase 6 (Planned) | Subscription system, JazzCash & Stripe payment integration |
| **v1.0.0** | Phase 7 (Planned) | PWA support, Urdu (اردو) internationalization, production deployment |

### Origin Story

The project began as a simple MERN stack application (`frontend/` + `backend/` folders using Vite and Ollama for local LLM inference). Recognizing the need for a more scalable, production-grade architecture, the project was rebuilt from the ground up as a **pnpm monorepo** powered by **Turborepo**, with a clear separation of concerns between the Next.js frontend and the Express TypeScript API.

---

## ✨ Features

### Phase 1 (Live)

- 🔐 **Authentication System** — JWT-based login/register with access & refresh token rotation
- 🏢 **Company Database** — 52 Pakistani tech companies pre-seeded (Systems Limited, i2c, Arbisoft, Motive, etc.)
- 🧠 **Quiz Stage** — AI-generated MCQ questions via Google Gemini API (with offline fallback question bank)
- 📊 **Aptitude Stage** — Pro-tier 15-question test covering logical, quantitative, and verbal reasoning
- ⚡ **Redis Caching** — Fast session and API response caching
- 🔄 **CI/CD Pipeline** — GitHub Actions for automated typecheck and API health checks
- 🌙 **Dark Theme UI** — Modern, responsive dark-themed interface built with Tailwind CSS

### Coming in Future Phases

- 💻 **Code Editor** — In-browser Monaco editor for live coding challenges
- 📹 **Video Interviews** — AI-powered video analysis using MediaPipe
- 🎙️ **Speech Analysis** — Real-time speech-to-text and communication scoring
- 🤖 **15 ML Models** — Comprehensive AI pipeline for full interview evaluation
- 📈 **Analytics Dashboard** — Detailed performance tracking and improvement insights
- 💳 **Payments** — JazzCash and Stripe subscription integration
- 🌐 **Urdu Support** — Full Urdu (اردو) language interface

---

## 🛠️ Tech Stack

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js** | 14 | React framework with App Router, SSR, SSG |
| **React** | 18 | UI component library |
| **TypeScript** | 5.4+ | Type-safe frontend development |
| **Tailwind CSS** | 3 | Utility-first CSS framework |
| **Vite** | Latest | Legacy frontend bundler (reference app) |

The frontend lives in `apps/web/` and is a Next.js 14 application with the App Router pattern. It features a dark-themed UI with a landing page, authentication pages, and a user dashboard. The legacy Vite-based React app remains in `frontend/` for reference.

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 20+ | JavaScript runtime |
| **Express** | 4 | Web application framework |
| **TypeScript** | 5.4+ | Type-safe backend development |
| **MongoDB** | 7 | Primary NoSQL database |
| **Mongoose** | Latest | MongoDB ODM for schema modeling |
| **Redis** | 7 | In-memory caching layer |
| **JWT** | Latest | Authentication tokens (access + refresh) |
| **bcrypt** | Latest | Password hashing |
| **Zod** | Latest | Schema validation for API inputs |

The backend lives in `apps/api/` and is an Express TypeScript REST API. It handles authentication, session management, company data, quiz generation, and aptitude test delivery.

### AI & ML Models

| Model / Service | Provider | Current Phase | Purpose |
|----------------|----------|--------------|---------|
| **Gemini API** | Google | ✅ Phase 1 | AI-generated MCQ quiz questions, fallback question bank |
| **Ollama (LLM)** | Meta/Ollama | 🔧 Legacy | Local LLM inference for interview Q&A (original backend) |
| **Groq LLM** | Groq | 🔜 Phase 2 | Ultra-fast code evaluation and written answer assessment |
| **MediaPipe Face** | Google | 🔜 Phase 3 | Real-time facial expression & eye contact analysis |
| **MediaPipe Pose** | Google | 🔜 Phase 3 | Body language and posture detection during video interview |
| **Speech-to-Text** | Google/Whisper | 🔜 Phase 3 | Real-time transcription of spoken answers |
| **NLP Sentiment** | HuggingFace | 🔜 Phase 4 | Sentiment & tone analysis of interview responses |
| **BERT/RoBERTa** | HuggingFace | 🔜 Phase 4 | Semantic similarity for answer quality scoring |
| **Code Analysis** | Custom ML | 🔜 Phase 4 | Code quality, complexity, and correctness evaluation |
| **Resume Parser** | Custom NLP | 🔜 Phase 4 | Automated CV parsing and skill extraction |
| **Scoring Model** | Custom ML | 🔜 Phase 4 | Overall interview performance prediction |
| **15 ML Models** | Mixed | 🔜 Phase 4 | Full ML pipeline for complete interview evaluation |

> **Note:** Phase 1 uses Google Gemini API for question generation. The `ml-service/` folder (Python) is the foundation for the upcoming ML pipeline (Phase 4).

### DevOps & Infrastructure

| Tool | Purpose |
|------|---------|
| **pnpm** | Fast, disk-efficient package manager |
| **Turborepo** | Monorepo build orchestration and caching |
| **Docker** | Containerization of all services |
| **Docker Compose** | Multi-container local development |
| **GitHub Actions** | CI/CD pipeline (typecheck + health checks) |
| **MongoDB Atlas** | Cloud-hosted database option |
| **Playwright** | End-to-end testing framework |

---

## 📁 Project Structure

```
ai-interview-pro/
├── apps/
│   ├── web/                    # Next.js 14 Frontend (TypeScript)
│   │   ├── app/                # App Router pages & layouts
│   │   ├── components/         # Reusable React components
│   │   ├── lib/                # Utility functions & API clients
│   │   └── Dockerfile          # Frontend container
│   └── api/                    # Express TypeScript Backend
│       ├── src/
│       │   ├── routes/         # API route handlers
│       │   ├── models/         # MongoDB/Mongoose models
│       │   ├── middleware/      # Auth, validation middleware
│       │   └── services/       # Business logic layer
│       └── Dockerfile          # Backend container
├── packages/
│   ├── shared-types/           # Zod schemas + TypeScript interfaces
│   └── shared-utils/           # Validators, constants, formatters
├── ml-service/                 # Python ML microservice (Phase 4)
├── mcp/                        # MCP (Model Context Protocol) integration
├── frontend/                   # Legacy Vite + React app (reference)
├── backend/                    # Legacy Express + Ollama app (reference)
├── scripts/                    # Database seed scripts & utilities
├── tests/                      # Playwright E2E tests
├── .github/workflows/          # GitHub Actions CI/CD
├── docker-compose.yml          # Multi-service Docker setup
├── turbo.json                  # Turborepo pipeline config
├── pnpm-workspace.yaml         # pnpm monorepo config
└── package.json                # Root workspace package
```

---

## 🚀 Getting Started

### Prerequisites

Before running the project, make sure you have:

- **Node.js** 20 or higher
- **pnpm** 9 (`npm install -g pnpm`)
- **MongoDB** (local instance or MongoDB Atlas cloud)
- **Redis** (optional but recommended for caching)
- **Gemini API Key** (optional — app works with fallback questions without it)
- **Git**

### Local Setup

#### Step 1 — Clone the Repository

```bash
git clone https://github.com/Ir786106/ai-interview-pro.git
cd ai-interview-pro
```

#### Step 2 — Set Up Environment Files

```bash
# Copy the environment template for the API
cp .env.example apps/api/.env

# Copy the environment template for the web app
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/api/.env` with your actual values:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/hireready-pk
JWT_SECRET=your_32_char_random_secret_here
JWT_REFRESH_SECRET=your_different_32_char_secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
GEMINI_API_KEY=your_gemini_api_key_here   # Optional
REDIS_URL=redis://127.0.0.1:6379
```

Edit `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

#### Step 3 — Install Dependencies

```bash
pnpm install
```

#### Step 4 — Build Shared Packages

```bash
pnpm --filter @hireready/shared-types build
pnpm --filter @hireready/shared-utils build
```

#### Step 5 — Seed the Database

```bash
# This seeds 52 Pakistani tech companies into MongoDB
pnpm seed
```

#### Step 6 — Start the Development Server

```bash
# Start both API and Web simultaneously
pnpm dev

# Or start them individually:
pnpm dev:api    # API only  → http://localhost:5000
pnpm dev:web    # Web only  → http://localhost:3000
```

#### Step 7 — Open in Browser

| Service | URL |
|---------|-----|
| 🌐 Web App | http://localhost:3000 |
| 🔌 API | http://localhost:5000/api |
| ✅ Health Check | http://localhost:5000/api/health |

---

### Docker Setup

Run the entire stack (MongoDB + Redis + API + Web) with a single command:

```bash
# Build and start all services
docker compose up --build

# Run in detached (background) mode
docker compose up --build -d

# Stop all services
docker compose down

# Stop and remove volumes (fresh start)
docker compose down -v
```

Docker services:

| Service | Port | Description |
|---------|------|-------------|
| `mongodb` | 27017 | MongoDB 7 database |
| `redis` | 6379 | Redis 7 Alpine cache |
| `api` | 5000 | Express TypeScript backend |
| `web` | 3000 | Next.js 14 frontend |

---

### Build for Production

```bash
# Build all packages and apps
pnpm build

# Build individual apps
pnpm --filter @hireready/web build
pnpm --filter @hireready/api build
```

---

### Running Tests

```bash
# Type checking across the monorepo
pnpm typecheck

# Linting
pnpm lint

# E2E tests (requires running app)
npx playwright test
```

---

## 📡 API Reference

### Authentication

| Method | Route | Description | Auth Required |
|--------|-------|-------------|--------------|
| `POST` | `/api/auth/register` | Register a new candidate | No |
| `POST` | `/api/auth/login` | Login → returns access + refresh tokens | No |
| `POST` | `/api/auth/refresh` | Refresh expired access token | No |
| `POST` | `/api/auth/logout` | Logout and invalidate tokens | Yes |

### Companies

| Method | Route | Description | Auth Required |
|--------|-------|-------------|--------------|
| `GET` | `/api/companies` | List all 52 Pakistani tech companies | Yes |
| `GET` | `/api/companies/:id` | Get company details | Yes |

### Interview Sessions

| Method | Route | Description | Auth Required |
|--------|-------|-------------|--------------|
| `POST` | `/api/sessions/start` | Start a new interview session | Yes |
| `GET` | `/api/sessions/:id` | Get session details | Yes |
| `PATCH` | `/api/sessions/:id/complete` | Mark session as complete | Yes |

### Quiz Stage

| Method | Route | Description | Auth Required |
|--------|-------|-------------|--------------|
| `POST` | `/api/quiz/generate` | Generate AI MCQ questions via Gemini | Yes |
| `POST` | `/api/quiz/submit` | Submit quiz answers | Yes |

### Aptitude Stage (Pro)

| Method | Route | Description | Auth Required |
|--------|-------|-------------|--------------|
| `POST` | `/api/aptitude/generate` | Generate 15 aptitude questions (Pro only) | Yes (Pro) |
| `POST` | `/api/aptitude/submit` | Submit aptitude answers | Yes (Pro) |

### Health

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | Server health check |

---

## 🔐 Environment Variables

### API (`apps/api/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | Yes | `development` | Environment mode |
| `PORT` | Yes | `5000` | API server port |
| `FRONTEND_URL` | Yes | `http://localhost:3000` | CORS allowed origin |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret for access tokens (32+ chars) |
| `JWT_REFRESH_SECRET` | Yes | — | Secret for refresh tokens (32+ chars, different) |
| `JWT_ACCESS_EXPIRY` | No | `15m` | Access token expiry |
| `JWT_REFRESH_EXPIRY` | No | `7d` | Refresh token expiry |
| `GEMINI_API_KEY` | No | — | Google Gemini API key for question generation |
| `REDIS_URL` | No | — | Redis connection URL for caching |

### Web (`apps/web/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |

---

## 🎓 Interview Stages

The platform simulates a complete Pakistani tech company interview process:

```
Stage 1: Quiz       → MCQ questions (AI-generated via Gemini)
Stage 2: Aptitude   → Logical, Quantitative, Verbal (Pro)
Stage 3: Written    → Coding challenge in Monaco Editor (Phase 2)
Stage 4: Video      → Live video interview with AI analysis (Phase 3)
Stage 5: HR         → Behavioral & HR questions (Phase 5)
```

---

## 🏢 Pakistani Companies Database

The platform includes 52 seeded Pakistani tech companies, including:

| Company | Domain |
|---------|--------|
| Systems Limited | Enterprise Software |
| i2c Inc. | Fintech / Payments |
| Arbisoft | Software Development |
| Motive | Fleet Management AI |
| Netsol Technologies | Leasing & Finance Software |
| Techlogix | IT Services |
| Folio3 | Software & AI Solutions |
| Confiz | Digital Transformation |
| Contour Software | ERP & Finance |
| 10Pearls | Product Engineering |
| … and 42 more | … |

---

## 🗺️ Roadmap

| Phase | Status | Key Features |
|-------|--------|--------------|
| **Phase 1** | ✅ Complete | Monorepo, Auth, Company DB, Quiz, Aptitude |
| **Phase 2** | 🔜 Next | Monaco Editor, Groq code eval, ML service |
| **Phase 3** | 🔜 Planned | Video interview, MediaPipe, Speech APIs |
| **Phase 4** | 🔜 Planned | 15 ML models, full AI pipeline |
| **Phase 5** | 🔜 Planned | HR stage, reports, analytics dashboard |
| **Phase 6** | 🔜 Planned | JazzCash/Stripe subscriptions |
| **Phase 7** | 🔜 Planned | PWA, Urdu (اردو) i18n, production deploy |

---

## 💡 Benefits

- 🎯 **Pakistan-Focused** — Built specifically for Pakistani tech job market with local companies
- 🤖 **Real AI, Not Templates** — Uses Google Gemini to generate fresh, contextual questions
- 📱 **Accessible** — Web-based, no installation required
- 💰 **Cost-Effective** — Free tier with quiz & aptitude; Pro for advanced features
- 🔄 **Continuous Learning** — AI adapts questions based on role and difficulty
- 🔐 **Secure** — JWT with refresh rotation, bcrypt password hashing
- ⚡ **Fast** — Redis caching, Turborepo build optimization
- 🐳 **Easy to Run** — One Docker command to spin up everything
- 🌐 **Urdu Support Coming** — Full Urdu interface planned for Phase 7

---

## 🤝 Contributing

Contributions are welcome! Here's how:

```bash
# Fork the repo, then:
git clone https://github.com/YOUR_USERNAME/ai-interview-pro.git
cd ai-interview-pro
pnpm install

# Create a feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add your feature"

# Push and open a Pull Request
git push origin feature/your-feature-name
```

Please make sure `pnpm typecheck` and `pnpm lint` pass before submitting a PR.

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ for Pakistan's Tech Community 🇵🇰**

[GitHub](https://github.com/Ir786106/ai-interview-pro) · [Report Bug](https://github.com/Ir786106/ai-interview-pro/issues) · [Request Feature](https://github.com/Ir786106/ai-interview-pro/issues)

</div>
