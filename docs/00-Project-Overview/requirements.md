# Requirements Specification: Functional & Non-Functional

## 1. Introduction
This document defines the complete functional and non-functional requirements for the **Lingotran Learner Progress Dashboard**. These requirements guide development across all 15 phases.

---

## 2. Functional Requirements (FR)

### FR-01: User Authentication & Profile
- **FR-01.1 Registration:** New learners can create an account providing `name`, unique `email`, and `password`.
- **FR-01.2 Password Hashing:** Passwords must be hashed using bcrypt (minimum 10 salt rounds) prior to database persistence.
- **FR-01.3 Login & Token Issuance:** Upon providing valid credentials, the system issues a signed JWT token containing the user identity.
- **FR-01.4 Profile Retrieval:** Authenticated users can retrieve their profile details (`id`, `name`, `email`, `currentCourseId`, `targetLanguage`) via `GET /api/auth/me`.
- **FR-01.5 Logout:** Client discards the token and resets authenticated application state.

### FR-02: Course & Curriculum Management
- **FR-02.1 Course Listing:** Retrieve available language courses via `GET /api/courses`.
- **FR-02.2 Course Hierarchy:** Retrieve a full course tree including chapters, units, and prompts via `GET /api/courses/:id`.
- **FR-02.3 Chapter Inspection:** View chapters belonging to a course with sequence order and title.
- **FR-02.4 Unit Details:** View unit metadata including estimated duration, skill focus, and unit sequence.

### FR-03: Learner Progress & Status Tracking
- **FR-03.1 Granular Unit States:** Each unit for a learner must have one of three status values:
  - `yet_to_start`
  - `in_progress`
  - `completed`
- **FR-03.2 Status Updates:** When a learner begins or finishes a unit, their progress record is created or updated in MongoDB.
- **FR-03.3 Overall Course Progress Calculation:**
  $$\text{Overall Progress} = \left(\frac{\text{Completed Units}}{\text{Total Course Units}}\right) \times 100$$
- **FR-03.4 Unit Status Statistics:** Calculate counts for:
  - Total Course Units
  - Completed Units
  - In-Progress Units
  - Yet-to-Start Units

### FR-04: Skill-Wise Analytics
- **FR-04.1 Four-Pillar Tracking:** Compute separate percentage proficiency for:
  - Listening
  - Speaking
  - Reading
  - Writing
- **FR-04.2 Dynamic Skill Computation:** Derive skill ratings dynamically from recent practice activity scores and completed unit prompt distributions.

### FR-05: Activity Stream
- **FR-05.1 Recent Activity Log:** Fetch the learner's latest learning actions (unit completions, practice sessions) sorted by timestamp descending.
- **FR-05.2 Activity Metadata:** Each activity entry displays unit name, skill category, score percentage, and relative time (e.g., "2 hours ago").

### FR-06: Dashboard Summary API
- **FR-06.1 Single Aggregated Endpoint:** `GET /api/progress/summary` returns:
  - Learner info (name, email, target language)
  - Active course info (id, title, total units)
  - Overall progress percentage
  - Unit statistics (completed, in-progress, yet-to-start)
  - Skill progress breakdown (listening, speaking, reading, writing)
  - Recent activity list (latest 5 activities)

### FR-07: Search, Navigation, and Filtering
- **FR-07.1 Unit Status Filter:** Filter curriculum units by status: *All*, *Completed*, *In Progress*, *Yet to Start*.
- **FR-07.2 Keyword Search:** Filter units in real time by unit title or chapter title.
- **FR-07.3 Collapsible Navigation:** Interactive accordion to expand or collapse chapters and view nested units.

---

## 3. Non-Functional Requirements (NFR)

### NFR-01: Performance & Latency
- Dashboard summary API (`GET /api/progress/summary`) response time under 200ms on local development.
- Initial client load time under 1.5 seconds using Vite modern bundling.

### NFR-02: Security
- **No Plaintext Passwords:** Passwords must never be stored, logged, or transmitted in plaintext.
- **JWT Protection:** Protected endpoints reject requests lacking a valid `Bearer <token>`.
- **Learner Isolation:** A learner can only access their own progress and activity records.
- **Input Validation:** All incoming request bodies are validated before reaching controller logic.

### NFR-03: Scalability & Architecture
- **Stateless Backend:** Express API retains no session state in memory; all state is encapsulated in JWT and MongoDB.
- **Clean Separation of Concerns:** Route $\rightarrow$ Middleware $\rightarrow$ Controller $\rightarrow$ Service $\rightarrow$ Mongoose Model.
- **Extensibility for Project 2:** Data models support multi-learner cohort aggregations without architectural redesign.

### NFR-04: Usability & Accessibility
- Clean SaaS design aesthetic with consistent color tokens, legible typography, and intuitive progress bars.
- Clear empty, loading, and error states for all asynchronous operations.
- Responsive layout adapting smoothly to desktop and tablet viewports.

