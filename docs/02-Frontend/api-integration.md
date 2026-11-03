# Frontend API Integration & Service Architecture

## 1. Introduction
Frontend API integration connects the user interface to backend services. In Lingotran, we implement the **Service Layer Pattern** on top of **Axios**, decoupling raw HTTP requests from React components.

---

## 2. Axios Request & Response Interceptors

In `client/src/services/api.js`:
- **Request Interceptor:** Automatically reads the JWT from `localStorage` and appends the `Authorization: Bearer <token>` header to every outgoing request.
- **Response Interceptor:** Unwraps response envelopes (`response.data`) and transforms HTTP error codes into clean error messages.

```javascript
// Request Interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lingotran_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

---

## 3. Dedicated Service Modules

| Service File | Domain Responsibility | Methods |
| :--- | :--- | :--- |
| `authService.js` | Authentication & credentials | `login()`, `register()`, `getMe()`, `logout()` |
| `courseService.js` | Curriculum & exercises | `getCourses()`, `getCourseById()`, `getUnitById()` |
| `progressService.js`| Learner metrics & completion | `getDashboardSummary()`, `getMyProgress()`, `updateUnitProgress()` |
| `activityService.js`| Audit trail & practice logs | `getMyActivities()` |

---

## 4. End-to-End Execution Flow

$$\text{User Click} \longrightarrow \text{Component Handler} \longrightarrow \text{Service Call} \longrightarrow \text{Axios Interceptor} \longrightarrow \text{Express API} \longrightarrow \text{MongoDB}$$

When data returns, React updates local state, re-renders the DOM, and closes any open modals.

