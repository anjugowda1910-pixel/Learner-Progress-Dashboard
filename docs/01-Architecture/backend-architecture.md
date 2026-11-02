# Backend Architecture: Express & Node.js Server

## 1. Introduction
The backend of the **Lingotran Learner Progress Dashboard** is a modular RESTful application server constructed using Node.js and Express.js. It acts as the central orchestrator between the React frontend and MongoDB persistence layer.

---

## 2. Architectural Design: Layered Architecture Pattern

We adopt the industry-standard **Controller-Service-Model** architectural pattern:

```
                  ┌──────────────────────┐
                  │    HTTP Request      │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │  Express Middleware  │ (CORS, JSON Parser, Auth Check)
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │     Router Layer     │ (Matches URL path and HTTP method)
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   Controller Layer   │ (Extracts input, validates, formats response)
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │    Service Layer     │ (Calculates progress, executes business rules)
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   Mongoose Models    │ (Executes queries, validates schema)
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   MongoDB Database   │
                  └──────────────────────┘
```

---

## 3. Directory Breakdown (`server/`)

| Directory | Responsibility | Example Files |
| :--- | :--- | :--- |
| `config/` | Database and third-party configurations | `db.js` |
| `controllers/` | Route handlers, payload parsing, response shaping | `authController.js`, `progressController.js` |
| `middleware/` | Interceptors for auth, validation, logging, errors | `authMiddleware.js`, `errorMiddleware.js` |
| `models/` | Mongoose schema definitions and validation | `User.js`, `Course.js`, `Progress.js` |
| `routes/` | URL endpoint definitions mapping to controllers | `authRoutes.js`, `progressRoutes.js` |
| `services/` | Core business logic and analytics computations | `progressService.js`, `authService.js` |
| `utils/` | Reusable pure utility functions | `generateToken.js`, `calculateProgress.js` |
| `seeds/` | Database initialization and mock data populator | `seedData.js` |
| `server.js` | Server initialization, middleware registration, listener | `server.js` |

---

## 4. Key Architectural Decisions

1. **Why Separate Controllers from Services?**
   - *Controllers* handle HTTP-specific concepts (request headers, query params, status codes).
   - *Services* handle business domain logic (e.g., calculating percentage progress, calculating skill averages).
   - *Benefit:* Business logic can be unit-tested without mocking HTTP requests and responses.

2. **Environment Variables via `dotenv`:**
   - Secrets (`JWT_SECRET`, `MONGO_URI`) and port configurations are kept in `.env` and never checked into source control.

3. **Standardized Response Envelope:**
   All API endpoints return a uniform response shape:
   ```json
   {
     "success": true,
     "data": { ... },
     "message": "Optional feedback"
   }
   ```

