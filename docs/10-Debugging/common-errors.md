# Common Errors and How to Fix Them

## Backend Errors

### 1. Port Already in Use — `EADDRINUSE`

**Error:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Cause:** A previous server process is still running on port 5000.

**Fix:**
```powershell
# Find and kill the process
$conn = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($conn) { Stop-Process -Id $conn.OwningProcess -Force }

# Then restart the server
npm run dev
```

---

### 2. MongoDB Not Running — `MongoNetworkError`

**Error:**
```
MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27017
```

**Cause:** The MongoDB daemon is not running.

**Fix:**
```powershell
# Start mongod manually
& "C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" --dbpath "d:\Learner Progress Dashboard\data\db" --bind_ip 127.0.0.1 --port 27017
```

Wait for: `"msg":"Waiting for connections","attr":{"port":27017}` before starting the server.

---

### 3. Invalid ObjectId — `CastError`

**Error:**
```json
{ "error": "Cast to ObjectId failed for value \"abc\" at path \"_id\"" }
```

**Cause:** The URL parameter is not a valid 24-character hex ObjectId.

**Fix in controller:**
```js
const unit = await Unit.findById(req.params.id);
// findById handles this — returns null for invalid IDs
if (!unit) return res.status(404).json({ message: 'Not found' });
```

Or validate before querying:
```js
if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({ message: 'Invalid ID format' });
}
```

---

### 4. JWT Errors

**`JsonWebTokenError: invalid signature`**
- Cause: Wrong `JWT_SECRET` in `.env` (e.g., server restarted with different secret)
- Fix: Ensure `.env` has consistent `JWT_SECRET`; re-login to get new token

**`TokenExpiredError: jwt expired`**
- Cause: Token older than `JWT_EXPIRE` (7 days in our config)
- Fix: Re-login to get a fresh token

**`SyntaxError: Unexpected token`**
- Cause: Token corrupted or truncated in `localStorage`
- Fix: Clear localStorage → `localStorage.removeItem('token')` → re-login

---

### 5. Validation Error — Missing Required Field

**Error:**
```json
{ "error": "User validation failed: email: Email is required" }
```

**Cause:** Calling `User.create()` without all required fields.

**Fix:** Always check `req.body` fields before passing to model:
```js
const { name, email, password } = req.body;
if (!name || !email || !password) {
  return res.status(400).json({ message: 'All fields required' });
}
```

---

### 6. Duplicate Key Error — `E11000`

**Error:**
```
MongoServerError: E11000 duplicate key error collection: lingotran_dashboard.users index: email_1
```

**Cause:** Trying to register with an email that already exists.

**Fix in controller:**
```js
const existing = await User.findOne({ email });
if (existing) {
  return res.status(409).json({ message: 'Email already registered' });
}
```

---

### 7. `req.body` is undefined

**Error:** `Cannot destructure property 'email' of undefined`

**Cause:** `express.json()` middleware is not applied before the route.

**Fix in `server.js`:**
```js
app.use(express.json());      // ← Must come BEFORE routes
app.use('/api/auth', authRoutes);
```

---

### 8. CORS Error in Browser

**Error:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/courses' from origin 'http://localhost:5173'
has been blocked by CORS policy
```

**Cause:** `cors()` middleware not applied, or applied after routes.

**Fix:**
```js
const cors = require('cors');
app.use(cors());              // ← Before all routes
app.use('/api/auth', authRoutes);
```

---

## Frontend Errors

### 9. Network Error (Axios)

**Error:** `Network Error` in browser console

**Cause:** Backend server is not running.

**Fix:**
1. Check if `npm run dev` is running in `server/`
2. Confirm it's on port 5000: `GET http://localhost:5000/api/health`
3. Verify Vite proxy in `vite.config.js`

---

### 10. "Cannot read properties of undefined (reading 'map')"

**Error:** `TypeError: Cannot read properties of undefined (reading 'map')`

**Cause:** Trying to `.map()` over data that hasn't loaded yet.

**Fix:** Always provide a default value:
```jsx
// ❌ Crashes if chapters is undefined during loading
{chapters.map(ch => <ChapterAccordion key={ch._id} chapter={ch} />)}

// ✅ Safe
{(chapters || []).map(ch => <ChapterAccordion key={ch._id} chapter={ch} />)}

// ✅ Or use loading state
if (loading) return <Spinner />;
```

---

### 11. 401 After Refresh

**Symptom:** User gets logged out after refreshing the page.

**Cause:** Token stored in React state (not localStorage) — lost on refresh.

**Fix:** Store token in localStorage AND rehydrate on mount:
```js
// On login
localStorage.setItem('token', token);

// In AuthContext useEffect
const token = localStorage.getItem('token');
if (token) { /* call /api/auth/me to restore session */ }
```

---

### 12. Seed Data Issues — Wrong Progress Percentage

**Symptom:** Dashboard shows wrong percentage after testing.

**Cause:** A test marked a unit complete, changing the database state from the 58% baseline.

**Fix:**
```bash
cd server && npm run seed
```

Re-seeding deletes everything and recreates the clean 58% baseline.

---

## Debugging Checklist

When something breaks, check in this order:

```
1. Is MongoDB running?               → Check task status or mongosh
2. Is the backend server running?    → curl http://localhost:5000/api/health
3. Is there a port conflict?         → Kill old process, restart server
4. Is the token valid?               → Check browser Network tab → request headers
5. Is the request body correct?      → Check browser Network tab → request payload
6. Is the route mounted?             → Check server.js app.use() calls
7. Is the middleware applied?        → Check route file for `protect`
8. Is the database seeded?           → npm run seed
```

