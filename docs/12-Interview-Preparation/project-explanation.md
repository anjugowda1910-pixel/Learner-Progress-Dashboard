# Project Defense & Master Architectural Explanation

## 1. The 60-Second Elevator Pitch
> *"I have built a production-style, full-stack learner progress dashboard for Lingotran using React, Node.js, Express, MongoDB, and Mongoose. The application solves learner disorientation by dynamically computing overall progress percentages, breaking down curricula into chapters and units across three discrete states (Completed, In Progress, Yet to Start), tracking competencies across all four language skills (Listening, Speaking, Reading, Writing), and rendering real-time analytics through a modern SaaS interface. Every number on the dashboard is dynamically derived from live database records without hardcoding."*

---

## 2. Technical Stack & Architectural Decisions

| Layer | Technology | Key Responsibility | Key Architectural Decision |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | Single-Page Application, Context state, interactive accordions, search & filter | Used Axios interceptors for automatic Bearer JWT injection; decoupled services from presentation. |
| **Backend** | Node.js + Express.js | REST API, Controller-Service-Model architecture, business calculations | Decoupled controllers from services so progress formulas can be unit-tested without HTTP mocking. |
| **Database** | MongoDB + Mongoose | Hierarchical curriculum documents, user progress, practice logs | Used normalized ObjectId referencing for Course $\rightarrow$ Chapter $\rightarrow$ Unit $\rightarrow$ Prompt to avoid the 16MB document boundary. |
| **Security** | JWT + bcrypt | Stateless authentication, encrypted passwords | Used Mongoose `pre('save')` hook with 10 salt rounds and `select: false` to guarantee password security. |

---

## 3. End-to-End Execution Walkthrough: Marking a Unit Complete

When a learner clicks **"Complete Unit"** inside the `UnitModal`:
1. **User Action:** React dispatches `progressService.updateUnitProgress(unitId, 'completed', 95)`.
2. **HTTP Request:** Axios attaches the JWT from `localStorage` in the `Authorization: Bearer <token>` header and issues a `PUT /api/progress/:unitId` request.
3. **Auth Middleware:** Express intercepts the request, decodes the token signature using `process.env.JWT_SECRET`, loads the user document, and attaches `req.user`.
4. **Controller:** `progressController.updateUnitProgress` validates inputs and checks if the unit was previously completed.
5. **Database Mutation:**
   - Updates the learner's `Progress` document to `status: 'completed'` and sets `completedAt: new Date()`.
   - Creates a new `Activity` log entry recording the skill, score, and timestamp.
6. **Dynamic Recalculation:** The client refetches `GET /api/progress/summary`. The analytics engine counts total units vs completed units and recalculates:
   $$\text{Progress} = \text{round}\left(\frac{\text{Completed Units}}{\text{Total Units}} \times 100\right)$$
   updating the dashboard from **58%** to **67%** in real time.
7. **React Re-render:** The updated state updates the progress bar, statistics cards, and activity timeline simultaneously.

---

## 4. Key Questions Mentor Harshan Might Ask

### Q1: Why did you track progress at the Unit level rather than storing a percentage directly on the User model?
*Answer:* Storing a static percentage on the User model causes data synchronization bugs whenever a course curriculum is updated (e.g. units added or removed). Granular unit-level tracking (`Progress` collection with a compound unique index on `userId + unitId`) provides source-of-truth accuracy, prevents stale data, and allows granular filtering by unit status.

### Q2: How did you ensure passwords can never be exposed?
*Answer:* Two layers of security:
1. Passwords are never saved in plaintext; Mongoose pre-save hooks hash them using `bcrypt` with 10 salt rounds.
2. In the `User` schema, the password field is configured with `select: false`, preventing queries like `User.find()` or `User.findById()` from returning the hash in API responses.

### Q3: What happens when an invalid JWT or an expired token is supplied?
*Answer:* The `authMiddleware.protect` function uses `jwt.verify()`. If the signature fails or the token has expired, it catches the error and immediately returns HTTP 401 Unauthorized with a structured error JSON, halting request execution before reaching controllers.

