# End-to-End Data Flow Architecture

## 1. Introduction
This guide maps the complete bidirectional journey of data as it travels across the Lingotran application tiers: from the user's browser down to the disk storage of MongoDB and back.

---

## 2. The 8-Stage Lifecycle Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Learner (Browser)
    participant React as React UI Component
    participant Service as Axios API Client
    participant Express as Express Router & Middleware
    participant Controller as Progress Controller
    participant Engine as Analytics Service
    participant Mongoose as Mongoose Models
    participant Mongo as MongoDB WiredTiger

    Learner->>React: Clicks "Complete Unit (+95%)"
    React->>Service: progressService.updateUnitProgress(unitId, 'completed', 95)
    Service->>Express: PUT /api/progress/:unitId (Header: Bearer JWT)
    Express->>Express: authMiddleware.protect verifies token signature
    Express->>Controller: Invokes updateUnitProgress(req, res)
    Controller->>Mongoose: Progress.findOne({ userId, unitId })
    Mongoose->>Mongo: BSON Query & Atomic Mutation
    Mongo-->>Mongoose: Updated Document
    Controller->>Mongoose: Activity.create({ userId, skill, score, timestamp })
    Controller-->>Service: JSON { success: true, message: 'Unit marked completed' }
    React->>Service: progressService.getDashboardSummary()
    Service->>Express: GET /api/progress/summary
    Express->>Engine: getLearnerDashboardSummary(userId)
    Engine->>Mongoose: Count units, evaluate status, compute formula
    Mongoose-->>Engine: Raw progress records
    Engine-->>Express: { overallProgress: 67, completed: 8, total: 12 }
    Express-->>Service: JSON Dashboard Payload (HTTP 200)
    Service-->>React: Hydrates React State (setSummary)
    React-->>Learner: Smooth CSS animation transitions bar from 58% to 67%
```

---

## 3. Detailed Stage Breakdown

### Stage 1: User Event in the DOM
The learner clicks a button in `UnitModal.jsx`. React's synthetic event system catches the `onClick` handler and dispatches an asynchronous call without triggering a browser page refresh.

### Stage 2: Service Layer & Interceptor Processing
`client/src/services/api.js` activates. Its request interceptor reads `localStorage.getItem('lingotran_token')` and injects:
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Stage 3: Network Transport & Express Ingestion
The packet traverses the TCP connection to port 5000. Express's HTTP server receives the socket data:
1. `cors()` validates the `Origin: http://localhost:5173`.
2. `express.json()` reads the stream buffers and deserializes the JSON body into `req.body`.
3. `authMiddleware.protect` extracts the Bearer token, invokes `jwt.verify(token, JWT_SECRET)`, and queries `User.findById(decoded.id)`.

### Stage 4: Controller Orchestration
`progressController` inspects parameters, validates that the status matches the enum `['yet_to_start', 'in_progress', 'completed']`, and calls the service layer.

### Stage 5: Database Persistence via Mongoose
Mongoose converts JavaScript types into BSON, applies schema validators, and executes the operation on MongoDB. MongoDB's WiredTiger storage engine commits changes to RAM cache and disk journals.

### Stage 6: Reverse Flow & UI Hydration
The response moves in reverse: Express wraps data in a `{ success: true, data: { ... } }` envelope. React receives the resolved Promise, triggers a state update (`setSummary`), and the Virtual DOM diffs and smoothly repaints the progress bar and statistics cards.

