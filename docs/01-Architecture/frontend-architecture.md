# Frontend Architecture: React & Vite Single-Page Application

## 1. Introduction
The frontend tier of the **Lingotran Learner Progress Dashboard** is a Single-Page Application (SPA) powered by React 18 and built with Vite. It is optimized for sub-second hot-module replacement (HMR), minimal bundle size, and a modular component design.

---

## 2. Component Hierarchy & Layout

```
App.jsx (Root Routing & Context Provider Wrapper)
│
├── AuthProvider (Global Authentication State & Token Management)
│
└── Layout (Persistent App Shell)
    ├── Navbar (Learner Name, Current Language Badge, Logout Action)
    │
    └── Main Content View (Dynamic Routed Page)
        ├── LoginPage (/login)
        ├── RegisterPage (/register)
        └── DashboardPage (/dashboard)
            ├── HeaderGreeting (Learner profile, motivational quote)
            ├── OverallProgressCard (Course title, progress bar, percentage)
            ├── StatsGrid (4 Metric Cards: Total, Completed, In-Progress, Yet-to-Start)
            ├── SkillMasteryCard (4 Skill Meters: Listening, Speaking, Reading, Writing)
            ├── RecentActivityTimeline (Latest 5 practice attempts)
            └── CurriculumSection
                ├── SearchAndFilterBar (Keyword search, status filter pills)
                └── ChapterAccordionList
                    └── UnitCardList (Unit sequence, title, duration, skill tag, status badge)
```

---

## 3. Directory Breakdown (`client/src/`)

| Directory | Purpose | Key Responsibilities |
| :--- | :--- | :--- |
| `components/common/` | Reusable atomic UI elements | `Button.jsx`, `ProgressBar.jsx`, `Badge.jsx`, `Card.jsx`, `Spinner.jsx` |
| `components/dashboard/`| Domain-specific dashboard widgets | `OverallProgressCard.jsx`, `SkillProgressCard.jsx`, `ActivityTimeline.jsx` |
| `components/course/`   | Course curriculum components | `ChapterAccordion.jsx`, `UnitCard.jsx`, `StatusFilter.jsx` |
| `components/layout/`   | Global structural components | `Navbar.jsx`, `Sidebar.jsx`, `Footer.jsx` |
| `pages/`               | Screen-level container views | `LoginPage.jsx`, `RegisterPage.jsx`, `DashboardPage.jsx` |
| `services/`            | API communication abstractions | `api.js` (Axios instance), `authService.js`, `progressService.js` |
| `context/`             | Global state containers | `AuthContext.jsx` (User, JWT token, login/logout handlers) |
| `hooks/`               | Custom reusable React hooks | `useAuth.js`, `useDashboard.js` |
| `utils/`               | Pure helper functions & constants | `formatDate.js`, `constants.js` |

---

## 4. State Management Strategy
- **Global Auth State:** Managed via React Context (`AuthContext`). Provides `user`, `token`, `isAuthenticated`, `login()`, `logout()`, and `loading` across the entire component tree.
- **Server Cache & Page State:** Managed within container page components using `useState` and `useEffect` with clean loading and error handling.
- **Local UI State:** Accordion toggle open/closed, filter pill selections, search query strings are maintained inside specific components via `useState`.

---

## 5. UI/UX Design System
- Modern SaaS color palette with semantic indicators:
  - **Brand Primary:** Indigo / Violet (`#4f46e5`, `#6366f1`)
  - **Completed (Success):** Emerald Green (`#10b981`)
  - **In Progress (Warning):** Amber / Orange (`#f59e0b`)
  - **Yet to Start (Neutral):** Slate Gray (`#64748b`)
- Fluid grid layouts using CSS Grid and Flexbox for responsiveness across mobile, tablet, and desktop screens.

