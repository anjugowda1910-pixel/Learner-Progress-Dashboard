# RESTful API Concepts & Endpoint Design

## 1. Introduction
REST (Representational State Transfer) is an architectural style for designing networked applications. A REST API utilizes standard HTTP verbs and stateless communication to enable clients and servers to interact through standard data representations (typically JSON).

---

## 2. Core REST Principles Applied in Lingotran

### 2.1 Standard HTTP Methods & Semantic Actions

| Method | Semantic Action | Lingotran Example | Idempotent? |
| :--- | :--- | :--- | :---: |
| **GET** | Retrieve resources without mutation | `GET /api/courses` | **Yes** |
| **POST** | Submit data to create a new resource | `POST /api/auth/register` | **No** |
| **PUT** | Replace or update existing resource | `PUT /api/progress/:unitId` | **Yes** |
| **DELETE** | Remove a resource | `DELETE /api/users/:id` | **Yes** |

### 2.2 Standard HTTP Status Codes

| Code | Meaning | When Returned in Lingotran |
| :--- | :--- | :--- |
| **200 OK** | Request succeeded | Successful GET or PUT progress update |
| **201 Created** | New resource created | Successful learner registration |
| **400 Bad Request** | Invalid input or duplicate | Duplicate email or malformed status |
| **401 Unauthorized** | Missing or invalid JWT | Expired token or bad password |
| **403 Forbidden** | Authenticated, but not authorized | Learner trying to view another learner's records |
| **404 Not Found** | Resource does not exist | Course or Unit ID not found |
| **500 Server Error** | Unexpected exception | Database connectivity failure |

---

## 3. Standard JSON Response Envelope

To ensure client predictability, all Lingotran endpoints return a uniform envelope:

```json
{
  "success": true,
  "count": 12,
  "data": { ... },
  "message": "Operation completed successfully"
}
```
Or for errors:
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

