# Routes and Controllers in Express.js

## What is a Route?

A **route** is a mapping between an HTTP method + URL path and the function that handles that request.

```
GET /api/courses  →  courseController.getCourses()
POST /api/auth/login  →  authController.login()
PUT /api/progress/:unitId  →  progressController.updateUnitProgress()
```

Think of routes like a **phone directory**: when a call (HTTP request) comes in, the directory (router) looks up the number (URL) and connects to the right person (controller function).

---

## Express Router

Express provides `Router()` to group related routes into separate files.

```js
// server/routes/courseRoutes.js
const express = require('express');
const router = express.Router();
const { getCourses, getCourseById } = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getCourses);
router.get('/:id', protect, getCourseById);

module.exports = router;
```

**Key points:**
- `router.get()`, `router.post()`, `router.put()` correspond to HTTP verbs
- `protect` is middleware that runs *before* the controller — it checks the JWT
- `:id` is a **route parameter** — `req.params.id` captures the value

---

## Mounting Routes on the App

All routers are mounted in `server/server.js`:

```js
app.use('/api/courses', courseRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/progress', progressRoutes);
```

This means `courseRoutes` only needs `GET /` (not `GET /api/courses`). The prefix `/api/courses` is added when mounting.

---

## What is a Controller?

A **controller** is a function that:
1. Reads input from `req` (body, params, query, user)
2. Calls the appropriate service or model
3. Sends a response via `res`

```js
// server/controllers/courseController.js
const Course = require('../models/Course');

const getCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCourses };
```

### The `req` Object (Request)
| Property | Contains | Example |
|---|---|---|
| `req.body` | POST/PUT payload (JSON) | `{ email: "...", password: "..." }` |
| `req.params` | URL path parameters | `req.params.id` from `/:id` |
| `req.query` | URL query string | `req.query.status` from `?status=completed` |
| `req.user` | Attached by `protect` middleware | `{ _id, name, email }` |
| `req.headers` | HTTP headers | `Authorization: Bearer <token>` |

### The `res` Object (Response)
| Method | Use |
|---|---|
| `res.status(200).json(data)` | Send JSON with status code |
| `res.status(404).json({ message })` | Send error with 404 |
| `res.status(201).json(data)` | Resource created |

---

## Our Route Map

| Method | Path | Controller | Auth? |
|---|---|---|---|
| POST | `/api/auth/register` | `authController.register` | ❌ |
| POST | `/api/auth/login` | `authController.login` | ❌ |
| GET | `/api/auth/me` | `authController.getMe` | ✅ |
| GET | `/api/courses` | `courseController.getCourses` | ✅ |
| GET | `/api/courses/:id` | `courseController.getCourseById` | ✅ |
| GET | `/api/chapters` | `chapterController.getChapters` | ✅ |
| GET | `/api/units/:id` | `unitController.getUnitById` | ✅ |
| GET | `/api/progress/summary` | `progressController.getDashboardSummary` | ✅ |
| PUT | `/api/progress/:unitId` | `progressController.updateUnitProgress` | ✅ |
| GET | `/api/activity/me` | `activityController.getMyActivities` | ✅ |

---

## Controller Pattern — Single Responsibility

Each controller function does **one** thing. Business logic (calculations, aggregations) is extracted into **services** (`progressService.js`). This separation makes the code testable and maintainable.

```
Request → Route → Middleware → Controller → Service → Model → Database
Response ←       ←           ←            ←         ←       ←
```

---

## Error Handling in Controllers

We use a consistent try/catch pattern:

```js
const getUnitById = async (req, res) => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) {
      return res.status(404).json({ success: false, message: 'Unit not found' });
    }
    res.status(200).json({ success: true, data: unit });
  } catch (error) {
    // Mongoose CastError = invalid ObjectId format
    res.status(500).json({ success: false, message: error.message });
  }
};
```

**Common HTTP Status Codes:**
| Code | Meaning |
|---|---|
| 200 | OK — request succeeded |
| 201 | Created — new resource made |
| 400 | Bad Request — invalid input |
| 401 | Unauthorized — no/invalid token |
| 403 | Forbidden — authenticated but not allowed |
| 404 | Not Found — resource doesn't exist |
| 500 | Internal Server Error — unexpected crash |

