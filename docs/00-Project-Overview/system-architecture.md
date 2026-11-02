# System Architecture & Technical Design

## 1. Introduction
The **Lingotran Learner Progress Dashboard** is built on a 3-tier, decoupled client-server architecture. It utilizes React on the presentation tier, Node.js and Express.js on the application tier, and MongoDB with Mongoose on the persistence tier.

---

## 2. Architecture Diagram

```mermaid
flowchart TD
    subgraph Presentation ["Presentation Layer (Client)"]
        Browser["User Browser"]
        ReactApp["React 18 SPA (Vite)"]
        Context["Auth & Dashboard State"]
        ApiClient["Axios API Client"]
        Browser <--> ReactApp
        ReactApp <--> Context
        Context <--> ApiClient
    end

    subgraph Application ["Application Layer (Express Server)"]
        Express["Express.js Server (Port 5000)"]
        AuthMid["JWT Auth Middleware"]
        Controllers["Controllers (HTTP Request/Response)"]
        Services["Business Logic & Analytics Services"]
        Express --> AuthMid
        AuthMid --> Controllers
        Controllers --> Services
    end

    subgraph Data ["Persistence Layer (MongoDB)"]
        Mongoose["Mongoose ODM (Schemas & Models)"]
        MongoDB[(MongoDB Database)]
        Mongoose <--> MongoDB
    end

    ApiClient <-->|RESTful JSON via HTTP(S)| Express
    Services <-->|Mongoose Queries & Aggregations| Mongoose
```

---

## 3. Tier Responsibilities

### 3.1 Presentation Tier (`client/`)
- **Technology:** React 18, Vite, React Router DOM, Modern CSS.
- **Role:** Pure presentation and user state management.
- **Responsibilities:**
  - Rendering UI views (Login, Registration, Dashboard, Course Viewer).
  - Intercepting user interactions and dispatching HTTP requests.
  - Storing the JWT token securely and attaching it to outgoing request headers (`Authorization: Bearer <token>`).
  - Handling loading, empty, and error states gracefully.

### 3.2 Application Tier (`server/`)
- **Technology:** Node.js, Express.js.
- **Role:** Business logic, security enforcement, validation, and analytics engine.
- **Responsibilities:**
  - Enforcing stateless authentication via JWT verification.
  - Validating incoming request payloads.
  - Calculating real-time learning metrics:
    $$\text{Overall Progress} = \left(\frac{\text{Completed Units}}{\text{Total Units}}\right) \times 100$$
  - Aggregating skill mastery and recent activities.
  - Returning consistent JSON response envelopes:
    ```json
    {
      "success": true,
      "data": { ... },
      "message": "Optional message"
    }
    ```

### 3.3 Persistence Tier (`MongoDB + Mongoose`)
- **Technology:** MongoDB Community / Atlas, Mongoose ODM.
- **Role:** Structured document storage, data integrity, and indexing.
- **Responsibilities:**
  - Maintaining collections: `users`, `courses`, `chapters`, `units`, `prompts`, `progresses`, `activities`.
  - Managing document relationships via Mongoose `ObjectId` references (`ref: 'Course'`, etc.).
  - Enforcing schema validation and automatic timestamps (`createdAt`, `updatedAt`).
  - Fast query execution through index optimization on frequently filtered fields (`userId`, `courseId`, `unitId`).

---

## 4. Cross-Cutting Concerns

| Concern | Strategy |
| :--- | :--- |
| **Authentication** | Bearer JWT with HMAC-SHA256 signature, signed with `JWT_SECRET`. |
| **Password Security** | Passwords hashed using `bcrypt` with salt round factor 10. |
| **Data Validation** | Server-side request validation middleware ensuring clean inputs. |
| **Error Handling** | Centralized Express error-handling middleware returning standardized error structures. |
| **CORS** | Configured via Express `cors` middleware to allow seamless development between `localhost:5173` (Vite) and `localhost:5000` (API). |
| **Seed Data** | Standalone deterministic seed script generating realistic curriculum, learners, progress, and activities for testing. |

---

## 5. Architectural Decisions & Trade-Offs

1. **Why JWT over Session Cookies?**
   - JWT tokens are stateless, lightweight, and simplify horizontal scaling or mobile client integration in future phases.
2. **Why Normalized Mongoose References for Course $\rightarrow$ Chapter $\rightarrow$ Unit?**
   - Normalization prevents unbounded document growth (16MB BSON limit) and enables direct querying of individual units and progress without loading entire courses.
3. **Why Dynamic Calculation over Storing Progress % in User Document?**
   - Storing a static percentage creates data drift and sync bugs if units are added, modified, or re-evaluated. Calculating dynamically ensures 100% data integrity.

