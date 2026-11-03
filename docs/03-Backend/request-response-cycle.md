# The Request-Response Cycle

## Overview

Every interaction between the React frontend and Node.js backend follows a strict cycle:

```
Browser → HTTP Request → Express Server → Controller → Database → HTTP Response → Browser
```

Understanding this cycle is essential to debugging any full-stack issue.

---

## Step-by-Step Walkthrough

### Example: Learner clicks "Submit & Mark Completed" on a unit

**1. React fires an API call**
```js
// client/src/services/progressService.js
const updateProgress = async (unitId, data) => {
  const response = await api.put(`/progress/${unitId}`, data);
  return response.data;
};
```

`api` is an Axios instance. The request interceptor automatically attaches the JWT:
```js
config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
```

**2. HTTP Request leaves the browser**
```
PUT http://localhost:5173/api/progress/64ab12... HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5...
Content-Type: application/json

{ "status": "completed", "scorePercentage": 85 }
```

**3. Vite dev server proxies the request**
The Vite config routes `/api/*` → `http://localhost:5000`:
```js
// client/vite.config.js
proxy: { '/api': { target: 'http://localhost:5000' } }
```
This is only for development. In production, a reverse proxy (Nginx) or the same server would handle this.

**4. Express receives the request**
`server.js` receives the request on port 5000. Middleware runs first:
- `cors()` — adds CORS headers to response
- `express.json()` — parses `{ status, scorePercentage }` into `req.body`

**5. Router matches the route**
```js
// server/routes/progressRoutes.js
router.put('/:unitId', protect, updateUnitProgress);
```
The `:unitId` captures `64ab12...` into `req.params.unitId`.

**6. `protect` middleware runs**
- Extracts Bearer token from `Authorization` header
- Calls `jwt.verify()` — validates signature and checks expiry
- Queries `User.findById(decoded.id)` — confirms account exists
- Attaches user to `req.user`
- Calls `next()` → continues to controller

**7. Controller runs**
```js
const updateUnitProgress = async (req, res) => {
  const { status, scorePercentage } = req.body;
  const userId = req.user._id;
  const unitId = req.params.unitId;

  // Upsert progress record
  const progress = await Progress.findOneAndUpdate(
    { userId, unitId },
    { status, scorePercentage, completedAt: new Date() },
    { upsert: true, new: true }
  );

  // Log activity
  await Activity.create({ userId, unitId, activityType: 'unit_completion', scorePercentage });

  res.status(200).json({ success: true, data: progress });
};
```

**8. Mongoose queries MongoDB**
Mongoose translates the JavaScript call into a MongoDB wire protocol command and sends it to `127.0.0.1:27017`.

**9. MongoDB executes the write**
Finds or creates a document in the `progress` collection matching `{ userId, unitId }` and updates it atomically.

**10. Response travels back**
```
HTTP/1.1 200 OK
Content-Type: application/json

{ "success": true, "data": { "status": "completed", "scorePercentage": 85 } }
```

**11. React processes the response**
The Axios response interceptor receives the data. The component's `onProgressUpdated` callback fires, which triggers `fetchDashboardData()`, refreshing all progress cards with the new percentage.

---

## Anatomy of an HTTP Request

```
Method  URL                        HTTP Version
  ↓      ↓                              ↓
PUT /api/progress/64ab12... HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJ...        ← Header
Content-Type: application/json      ← Header

{ "status": "completed" }           ← Body (for POST/PUT)
```

## Anatomy of an HTTP Response

```
HTTP/1.1 200 OK                     ← Status line
Content-Type: application/json      ← Header

{ "success": true, "data": {...} }  ← Body
```

---

## The Role of `async/await`

Every database operation is asynchronous — it takes time and we must wait for the result before continuing. `async/await` is syntactic sugar over Promises:

```js
// Without async/await (Promise chaining)
Progress.findOneAndUpdate(query, update)
  .then(progress => res.json({ data: progress }))
  .catch(err => res.status(500).json({ message: err.message }));

// With async/await (cleaner)
try {
  const progress = await Progress.findOneAndUpdate(query, update);
  res.json({ data: progress });
} catch (err) {
  res.status(500).json({ message: err.message });
}
```

---

## Common Cycle Failures and Diagnosis

| Symptom | Likely Cause | Fix |
|---|---|---|
| Network Error in browser | Server not running | Start with `npm run dev` |
| 401 Unauthorized | Token missing or expired | Log in again; check localStorage |
| 404 Not Found | Route not mounted in server.js | Check `app.use('/api/...')` |
| 500 Internal Server Error | MongoDB not running | Start mongod daemon |
| CORS error in browser | cors() missing or wrong config | Ensure `app.use(cors())` before routes |
| `req.body` is undefined | `express.json()` not applied | Add `app.use(express.json())` |

