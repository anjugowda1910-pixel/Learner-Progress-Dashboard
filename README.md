# Lingotran Learner Progress Dashboard

> **Internship Project** | Anju A. Gowda | Mentor: Harshan Aiyappa  
> **Stack:** React · Node.js · Express.js · MongoDB · JWT

A full-stack web application for Lingotran learners to track their language learning progress, navigate curriculum, and view skill analytics.

---

## 🚀 Features

- **JWT Authentication** — Secure register/login with bcrypt password hashing
- **Live Progress Tracking** — Real-time progress percentage updates as units are completed
- **Curriculum Navigation** — Browse courses → chapters → units with collapsible accordions
- **Interactive Unit Practice** — Multiple choice, text translation, and audio repeat prompts
- **Skill Analytics** — Speaking, Listening, Reading, Writing proficiency bars
- **Recent Activity Feed** — Chronological learning history
- **Search & Filter** — Filter units by status (Completed / In Progress / Not Started)
- **Learner Data Isolation** — Each learner can only access their own progress data

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Axios, Lucide Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Dev Tools | Nodemon, ESLint, Git |

---

## 📁 Project Structure

```
d:\Learner Progress Dashboard\
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # ProgressBar, Badge
│   │   │   ├── layout/        # Navbar
│   │   │   ├── dashboard/     # OverallProgressCard, StatsGrid, SkillProgressCard, ActivityFeed
│   │   │   └── course/        # ChapterAccordion, UnitCard, UnitModal, SearchAndFilter
│   │   ├── context/           # AuthContext (global auth state)
│   │   ├── hooks/             # useAuth
│   │   ├── pages/             # LoginPage, RegisterPage, DashboardPage, ProfilePage
│   │   └── services/          # API service functions (Axios)
│   └── vite.config.js         # Proxy /api → localhost:5000
├── server/                    # Node.js/Express backend
│   ├── config/                # MongoDB connection
│   ├── controllers/           # Request handlers
│   ├── middleware/            # JWT auth middleware
│   ├── models/                # Mongoose schemas (7 models)
│   ├── routes/                # Express routers
│   ├── seeds/                 # Database seed script
│   ├── services/              # Business logic (progress calculations)
│   ├── test/                  # Automated test suite (12 tests)
│   └── server.js              # App entry point
└── docs/                      # Technical learning documentation (15 topics)
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local installation)
- Git

### 1. Clone & Install

```bash
git clone https://github.com/your-username/lingotran-learner-progress-dashboard.git
cd "lingotran-learner-progress-dashboard"

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Environment Setup

Create `server/.env`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/lingotran_dashboard
JWT_SECRET=lingotran_super_secret_jwt_key_2026_secure
JWT_EXPIRE=7d
PORT=5000
```

### 3. Start MongoDB

```powershell
# Windows — start mongod daemon
& "C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" --dbpath ".\data\db" --bind_ip 127.0.0.1 --port 27017
```

### 4. Seed the Database

```bash
cd server
npm run seed
```

### 5. Start the Application

```bash
# Terminal 1: Backend
cd server && npm run dev

# Terminal 2: Frontend
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔑 Demo Credentials

| Field | Value |
|---|---|
| Email | `alex@lingotran.com` |
| Password | `password123` |

Demo learner "Alex Rivera" starts with **58% progress** (7/12 units completed) across all 4 skills.

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login, receive JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/courses` | ✅ | List all courses |
| GET | `/api/courses/:id` | ✅ | Course with chapter/unit hierarchy |
| GET | `/api/chapters` | ✅ | List chapters |
| GET | `/api/units/:id` | ✅ | Unit with prompts |
| GET | `/api/progress/summary` | ✅ | Dashboard summary (overall%, skills) |
| PUT | `/api/progress/:unitId` | ✅ | Update unit progress |
| GET | `/api/activity/me` | ✅ | Recent activity feed |
| GET | `/api/health` | ❌ | Server health check |

---

## 🧪 Running Tests

```bash
# Ensure MongoDB is running and database is seeded, then:
cd server && node test/fullStackTest.js
```

**12/12 tests pass**, covering: authentication, authorization, curriculum APIs, progress calculations, dynamic recalculation, and cross-learner data isolation.

---

## 📚 Documentation

The `docs/` directory contains a comprehensive technical learning guide:

| Section | Topics |
|---|---|
| `00-Project-Overview/` | Requirements, architecture, user workflows |
| `01-Architecture/` | System design, data flow diagrams |
| `02-Frontend/` | React, components, state, hooks, API integration |
| `03-Backend/` | Node.js, Express, REST APIs, middleware, services |
| `04-Database/` | MongoDB, Mongoose, CRUD, relationships, indexing |
| `05-Authentication-Security/` | JWT, bcrypt, protected routes, security practices |
| `06-Features/` | Progress calculation, filtering, dashboard features |
| `07-APIs/` | Complete API reference |
| `08-Testing/` | Testing strategies and test suite documentation |
| `09-Git-GitHub/` | Version control and collaboration workflow |
| `10-Debugging/` | Common errors and debugging techniques |
| `12-Interview-Preparation/` | Technical Q&A for mentor review |

---

## 🎯 Progress Formula

```
Overall Progress = Math.min(100, Math.max(0, Math.round((completedUnits / totalUnits) × 100)))
```

Progress is calculated live from the database on every dashboard load — no cached values.

---

## 👨‍💻 Development

| Command | Description |
|---|---|
| `cd server && npm run dev` | Start backend with hot reload (nodemon) |
| `cd client && npm run dev` | Start frontend with hot reload (Vite) |
| `cd server && npm run seed` | Reset database to 58% baseline |
| `cd server && node test/fullStackTest.js` | Run 12 automated tests |

---

## 📋 Git History

```
7884853 test: implement automated test suite, debugging analysis, and interview preparation
c187e20 feat: build learner dashboard with curriculum navigation, skill charts, and full-stack integration
31e987c feat: implement authentication, curriculum APIs, and dynamic progress analytics
6f270b3 feat: create database models and seed script for Spanish A1 curriculum
6de07b4 feat: initialise React and Express with health-check and MongoDB connection
```

---

*Built as part of the Lingotran internship program — Anju A. Gowda, 2026*

