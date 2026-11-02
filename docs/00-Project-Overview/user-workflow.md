# User Workflow & Journey: Lingotran Learner Progress Dashboard

## 1. Introduction
This document illustrates the end-to-end user experience and state transitions of a learner interacting with the Lingotran platform.

---

## 2. End-to-End User Journey

```mermaid
flowchart TD
    A([Learner visits App]) --> B{Has Account?}
    B -- No --> C[Register Page: Enters Name, Email, Password]
    C --> D[Submit Registration]
    D --> E[Server hashes password & creates User]
    E --> F[JWT token returned]

    B -- Yes --> G[Login Page: Enters Email, Password]
    G --> H[Submit Login]
    H --> I[Server verifies credentials & issues JWT]
    I --> F

    F --> J[Client stores JWT in Storage & Auth Context]
    J --> K[Navigate to Dashboard /dashboard]

    K --> L[Dashboard mounts: Dispatches GET /api/progress/summary]
    L --> M{Summary Loaded?}
    M -- Loading --> N[Display Skeleton / Loading Spinner]
    M -- Error --> O[Display Error State with Retry Button]
    M -- Success --> P[Render Learner Dashboard]

    P --> Q1[View Overall Progress % and Unit Stats Cards]
    P --> Q2[Inspect 4 Skill Progress Bars]
    P --> Q3[Review Recent Activity Stream]
    P --> Q4[Explore Chapters & Units]

    Q4 --> R{Interact with Units}
    R --> S[Filter by status: Completed / In Progress / Yet to Start]
    R --> T[Search units by keyword]
    R --> U[Select Unit to inspect prompts / start learning]
    
    U --> V[Unit status transitions: yet_to_start -> in_progress -> completed]
    V --> W[Server updates Progress record & recalculates metrics]
    W --> P
```

---

## 3. Detailed Step-by-Step Flow

### Stage 1: Onboarding & Authentication
1. **Visit:** Learner opens `http://localhost:5173`.
2. **Auth Guard:** The client checks for an active, valid JWT token in `localStorage`. If absent, learner is redirected to `/login`.
3. **Register / Login:**
   - On registration, user selects their target language track (e.g., *Spanish*).
   - Upon successful verification, the backend issues a signed JWT containing `{ id: user._id }`.
   - The React client sets the token into `AuthContext` and Axios default headers.

### Stage 2: Dashboard Overview
1. **Initial Mount:** The dashboard dispatches `GET /api/progress/summary`.
2. **Visual Hierarchy:**
   - **Top Navigation Bar:** Shows learner name, target language flag/badge, and logout action.
   - **Hero Progress Card:** Shows the active course title (*Spanish A1*), total units, completed units, and an animated progress bar displaying the exact percentage.
   - **Stats Grid:** 4 key metrics:
     1. Overall Completion Percentage
     2. Completed Units count
     3. In-Progress Units count
     4. Yet-to-Start Units count
   - **Skill Mastery Matrix:** 4 progress meters for Listening, Speaking, Reading, Writing.
   - **Recent Activity Feed:** Last 5 completed exercises with timestamps and scores.

### Stage 3: Curriculum Exploration & Navigation
1. **Chapter Accordion:** Learner expands chapters to see individual units.
2. **Unit Cards:** Each unit displays:
   - Sequence number (e.g., Unit 1.2)
   - Title (e.g., "Introducing Yourself")
   - Estimated duration (e.g., "15 min")
   - Focus skill badge (e.g., "Speaking")
   - Status badge:
     - ⚪ `Yet to Start` (Gray)
     - 🟡 `In Progress` (Amber)
     - 🟢 `Completed` (Green)
3. **Interactive Filtering:** Learner clicks filter pills (`All`, `Completed`, `In Progress`, `Yet to Start`) to filter the unit list instantly.
4. **Live Search:** Learner types in the search bar to filter units in real time.

---

## 4. State Transitions for Units
The lifecycle of a unit for an individual learner follows strict deterministic states:

```
[Yet to Start]  ────(Learner opens/starts unit)────►  [In Progress]
      │                                                     │
      │                                                     ▼
      └─────────(Learner completes all unit prompts)───► [Completed]
```

- When a unit reaches `Completed`, the backend updates the learner's `Progress` document, logs a new `Activity` record, and recalculates the overall course completion percentage immediately.

