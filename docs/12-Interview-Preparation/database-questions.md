# Interview Preparation — Database Questions

## MongoDB and Database Design

### Q1: Why did you choose MongoDB over a SQL database like MySQL?

**Answer:**
MongoDB was chosen because our data model is document-oriented and hierarchical — a course contains chapters, which contain units, which contain prompts. Representing this in MongoDB is natural (nested or referenced documents), while SQL would require 4+ tables with complex JOINs for every read.

MongoDB's flexible schema also allowed us to iterate quickly during development — adding a field to a model doesn't require a schema migration.

That said, for a production LMS at scale, a relational database (PostgreSQL) might be preferred for stronger referential integrity and complex multi-table analytics.

---

### Q2: Why did you use referenced ObjectIds instead of embedding all chapters, units, and prompts inside the Course document?

**Answer:** Five technical reasons:

1. **16MB BSON limit** — MongoDB documents cannot exceed 16MB. A course with 10 chapters × 5 units × 50 prompts = 2,500 embedded prompts would exceed this hard limit.

2. **Unnecessary data loading** — Every request for course metadata would load all nested chapters, units, and prompts, wasting memory and bandwidth.

3. **Granular querying** — We can't efficiently query "give me only the prompts for Unit 7" without loading the entire course document.

4. **Progress tracking requires stable ObjectIds** — `Progress.unitId` references a specific unit. Embedded sub-documents don't have stable, independently addressable `_id` values.

5. **Write amplification** — Fixing a typo in one prompt would require rewriting the entire 16MB course document. With references, only the 300-byte `Prompt` document is rewritten.

---

### Q3: What is the compound unique index on the Progress collection, and why is it important?

**Answer:**
```js
progressSchema.index({ userId: 1, unitId: 1 }, { unique: true });
```

This ensures one learner can have exactly one progress record per unit. Without it, rapidly clicking "Submit" could create duplicate progress records (a race condition). With it, MongoDB rejects any attempt to insert a second `(userId, unitId)` pair with a duplicate key error.

We handle this at the application level by using `findOneAndUpdate` with `{ upsert: true }` — this atomically creates-or-updates the single record, never creating duplicates.

---

### Q4: What is the Progress formula, and how does it handle edge cases?

**Answer:**
```js
percentage = Math.min(100, Math.max(0, Math.round((completedUnits / totalUnits) * 100)))
```

- `Math.round()` — prevents floating point precision issues (e.g., 58.333... → 58)
- `Math.max(0, ...)` — prevents negative percentages if data is corrupted
- `Math.min(100, ...)` — prevents percentages above 100 (e.g., if totalUnits was set incorrectly)

The `yet_to_start` count is **implicit** — we don't store a "yet_to_start" Progress record. A unit is yet_to_start if there is no Progress document for `{userId, unitId}`. This is a key design decision that reduces database writes.

---

### Q5: What is `populate()` in Mongoose and what does it do under the hood?

**Answer:**
`populate()` replaces an ObjectId reference with the full document it points to:
```js
const progress = await Progress.findOne({ userId })
  .populate('unitId', 'title focusSkill');
// progress.unitId goes from "64ab12..." → { title: "Hello", focusSkill: "speaking" }
```

Under the hood, Mongoose makes **two separate database queries**:
1. Query the `progress` collection for the document
2. Query `db.units.find({ _id: { $in: [unitIds] } })` to fetch referenced units

This is NOT a SQL JOIN — it's a client-side merge. This is important for performance: excessive `populate()` on large datasets can be slow because it requires multiple round trips to the database.

---

## Interview Preparation — Backend Questions

### Q6: What is JWT and why is it stateless?

**Answer:**
JWT (JSON Web Token) is a self-contained token that carries the user's identity (`{ id: userId }`) signed with a secret key. The server doesn't store session state — it simply verifies the signature on each request.

**Stateless** means: the server can verify who you are from the token alone, without looking up a session in a database. This enables horizontal scaling (any server instance can verify any token).

**Trade-off:** Once issued, a JWT cannot be invalidated until it expires. For logout in our app, we simply delete the token from localStorage (client-side). For true logout (preventing token reuse), you'd maintain a server-side token blacklist.

---

### Q7: What is the Controller-Service-Model pattern?

**Answer:**
It's a separation-of-concerns pattern:
- **Controller** — reads `req`, calls service, sends `res` (thin, no business logic)
- **Service** — business logic, calculations, orchestration (e.g., `calculateOverallProgress`)
- **Model** — database schema + data access (Mongoose model + queries)

**Why:** Each layer has a single responsibility. When requirements change, only the relevant layer changes. Services can be unit-tested without HTTP. Multiple controllers can call the same service function without duplicating logic.

---

### Q8: How does dynamic progress recalculation work?

**Answer:**
When a learner marks a unit complete:
1. `PUT /api/progress/:unitId` is called with `{ status: 'completed', scorePercentage: 85 }`
2. Controller calls `Progress.findOneAndUpdate({ userId, unitId }, ..., { upsert: true })`
3. A new `Activity` record is created automatically (audit log)
4. The frontend receives the success response
5. `onProgressUpdated()` callback fires, triggering `fetchDashboardData()`
6. Dashboard re-calls `GET /api/progress/summary`
7. `calculateOverallProgress()` runs a fresh `countDocuments({ status: 'completed' })` query
8. New percentage (e.g., 67%) is returned and rendered

**Key point:** We don't cache the percentage — we recalculate it live from the database every time. This guarantees accuracy but could be optimized with caching at scale.

---

## Interview Preparation — Frontend Questions

### Q9: What is the difference between `useState` and `useContext`?

**Answer:**
- `useState` — local state for a single component. Changes only affect that component and its children via props.
- `useContext` — global state shared across many components without prop drilling.

We use `useContext` for authentication state (`user`, `isAuthenticated`, `login`, `logout`) because it's needed in `Navbar`, `DashboardPage`, `ProfilePage`, `LoginPage` — drilling it through props would require passing it through many intermediate components.

We use `useState` for local UI state like `isExpanded` in `ChapterAccordion`, `selectedUnit` in `DashboardPage`, and `filterStatus` in `SearchAndFilter`.

---

### Q10: What is prop drilling and how did you avoid it?

**Answer:**
**Prop drilling** is passing props through multiple layers of components that don't need the data — just to get it to a deeply nested component.

```
App → DashboardPage → ChapterAccordion → UnitCard → UnitModal → (needs user.name)
           ↓                   ↓              ↓           ↓
         passes user        passes user   passes user  passes user
```

We avoided this for authentication data by using `AuthContext` — any component can call `useAuth()` to access `user` directly without it being passed as a prop through every parent.

---

## Technical Questions from Mentor (Expected)

### Q11: "What would you improve if you had more time?"

**Strong answer points:**
1. Add pagination to the activity feed (currently returns all records)
2. Add Redis caching for the dashboard summary (recalculate on update, cache otherwise)
3. Implement a real test runner (Jest) with unit tests for `progressService.js`
4. Add multi-course support (learner enrolled in multiple courses)
5. Add Cypress end-to-end tests for critical user flows
6. Add rate limiting (`express-rate-limit`) to prevent brute-force attacks on login
7. Move token storage from `localStorage` to `httpOnly` cookies (XSS protection)

### Q12: "How does your app handle multiple learners?"

**Answer:**
Every API query is scoped by `userId = req.user._id` (set by `protect` middleware from the JWT). Learner A's progress records have `userId = A`, Learner B's have `userId = B`. A can never see B's data because:
1. All queries include `{ userId: req.user._id }` 
2. The `GET /api/progress/:userId` endpoint returns 403 if the requested userId doesn't match `req.user._id`

This is enforced server-side — client-side checks are UX only.

