# API Overview

## What is an API?

An **API (Application Programming Interface)** is a contract between two software systems. In our app, the React frontend and Node.js backend communicate through a REST API — a set of URLs (endpoints) that accept HTTP requests and return JSON responses.

```
React Frontend                    Node.js Backend
(localhost:5173)                  (localhost:5000)

LoginPage.jsx  ──POST /api/auth/login──→  authController.login()
DashboardPage  ──GET  /api/progress/summary──→  progressController.getDashboardSummary()
UnitModal.jsx  ──PUT  /api/progress/:unitId──→  progressController.updateUnitProgress()
```

---

## Base URL

In development: `http://localhost:5000/api`

All endpoints are prefixed with `/api`. The Vite dev proxy maps:
```
Frontend: http://localhost:5173/api/... → http://localhost:5000/api/...
```

In production, the base URL would be your deployed server URL (e.g., `https://api.lingotran-dashboard.com`).

---

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Our Axios instance attaches this automatically from `localStorage`. Endpoints without `protect` middleware (login, register) do not require a token.

---

## Response Format

All API responses follow a consistent structure:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Description of what went wrong"
}
```

This consistency allows the frontend to always check `response.data.success` and handle both cases uniformly.

---

## Complete Endpoint Inventory

### Authentication Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Create a new learner account |
| POST | `/api/auth/login` | ❌ | Log in, receive JWT |
| GET | `/api/auth/me` | ✅ | Get current user profile |

### Course Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/courses` | ✅ | List all courses |
| GET | `/api/courses/:id` | ✅ | Get course with chapter/unit hierarchy |

### Chapter Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/chapters` | ✅ | List all chapters (optional `?courseId=`) |
| GET | `/api/chapters/:id` | ✅ | Get single chapter |

### Unit Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/units` | ✅ | List all units (optional filters) |
| GET | `/api/units/:id` | ✅ | Get unit with its prompts |

### Progress Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/progress/summary` | ✅ | Learner dashboard summary (overall%, skills) |
| GET | `/api/progress/me` | ✅ | All progress records for current user |
| GET | `/api/progress/:userId` | ✅ | Progress by user ID (403 if not own) |
| PUT | `/api/progress/:unitId` | ✅ | Update (or create) unit progress |

### Activity Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/activity/me` | ✅ | Recent activity feed for current user |
| GET | `/api/activity/:userId` | ✅ | Activity by user ID |

### Health Check
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | ❌ | Server and database status |

---

## Request / Response Examples

### POST `/api/auth/login`
**Request:**
```json
{ "email": "alex@lingotran.com", "password": "password123" }
```
**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "id": "...", "name": "Alex Rivera", "email": "alex@lingotran.com", "role": "learner" }
}
```

### GET `/api/progress/summary?courseId=<id>`
**Response (200):**
```json
{
  "success": true,
  "data": {
    "overall": { "completedCount": 7, "totalUnits": 12, "percentage": 58 },
    "skillProficiency": { "speaking": 82, "listening": 75, "reading": 88, "writing": 70 },
    "unitStatusCounts": { "completed": 7, "in_progress": 3, "yet_to_start": 2 }
  }
}
```

### PUT `/api/progress/:unitId`
**Request:**
```json
{ "status": "completed", "scorePercentage": 85 }
```
**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "...",
    "unitId": "...",
    "status": "completed",
    "scorePercentage": 85,
    "completedAt": "2026-11-03T12:00:00.000Z"
  }
}
```

---

## API Testing

You can test all endpoints using our automated test suite:
```bash
cd server
node test/fullStackTest.js
```

Or manually with tools like:
- **curl** (command line)
- **Postman** (GUI)
- **Thunder Client** (VS Code extension)
- **Browser DevTools** (GET endpoints only)

