# Protected Routes

## What is a Protected Route?

A **protected route** is an API endpoint (or UI page) that requires authentication — the user must be logged in and present a valid JWT to access it.

**Unprotected routes:**
- `POST /api/auth/register` — anyone can create an account
- `POST /api/auth/login` — anyone can attempt to log in

**Protected routes (require JWT):**
- `GET /api/auth/me` — who am I?
- `GET /api/courses` — only logged-in learners see the curriculum
- `GET /api/progress/summary` — private progress data
- `PUT /api/progress/:unitId` — only learner can update their own progress

---

## Backend: The `protect` Middleware

`server/middleware/authMiddleware.js` guards every protected route:

```js
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorized — invalid token' });
  }
};
```

Applied to routes like this:
```js
router.get('/summary', protect, getDashboardSummary);
//                     ↑
//          This runs BEFORE getDashboardSummary
```

**What happens if someone calls this route without a token?**
```json
HTTP 401 Unauthorized
{ "success": false, "message": "Not authorized — no token" }
```

The controller function never runs.

---

## Frontend: Protected Routes in React

On the frontend, we prevent unauthenticated users from seeing protected pages.

Our `App.jsx` checks authentication state:

```jsx
const App = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <LoadingSpinner />;

  if (!isAuthenticated) {
    return <LoginPage />;  // Redirect to login if not authenticated
  }

  return (
    // Protected pages — only rendered when authenticated
    <div>
      <Navbar />
      {activeTab === 'dashboard' && <DashboardPage />}
      {activeTab === 'curriculum' && <DashboardPage />}
      {activeTab === 'profile' && <ProfilePage />}
    </div>
  );
};
```

**Key principle:** The frontend check is for UX only — it prevents the user from seeing the login page after they've authenticated. The **real** security check is always on the backend.

---

## Session Rehydration on Page Refresh

When the user refreshes the browser, React state is lost — but we don't want them to have to log in again.

Our `AuthContext.jsx` rehydrates the session on mount:

```jsx
useEffect(() => {
  const token = localStorage.getItem('token');
  if (token) {
    // Verify token is still valid by calling /api/auth/me
    getCurrentUser()
      .then(data => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('token'); // Token expired or invalid
        setUser(null);
      })
      .finally(() => setLoading(false));
  } else {
    setLoading(false);
  }
}, []);
```

**Flow:**
1. Page loads → check `localStorage` for token
2. Token found → call `GET /api/auth/me` to verify it's still valid
3. Server validates token → returns user data → user stays logged in
4. Token expired → server returns 401 → remove from localStorage → show login page

---

## Authorization vs. Authentication (Review)

Both are handled at the route level:

```js
// Authentication: Are you logged in?
router.get('/summary', protect, getDashboardSummary);

// Authorization: Are you allowed to see THIS data?
const getProgressByUserId = async (req, res) => {
  const requestedUserId = req.params.userId;
  const currentUserId = req.user._id.toString();

  if (requestedUserId !== currentUserId) {
    return res.status(403).json({
      success: false,
      message: 'Access denied — you can only view your own progress'
    });
  }

  // Proceed to fetch progress...
};
```

- **401 Unauthorized** = Not authenticated (no token or invalid token)
- **403 Forbidden** = Authenticated but not permitted to access this resource

---

## Token Storage and Logout

**Storing the token:**
```js
// On successful login:
localStorage.setItem('token', data.token);
```

**Auto-attaching to every request:**
```js
// In client/src/services/api.js (Axios interceptor)
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

**Logout:**
```js
const logout = () => {
  localStorage.removeItem('token');  // Destroy client-side token
  setUser(null);                     // Clear React state
  // Server-side: JWTs are stateless — no server-side invalidation needed
  // Token simply expires after JWT_EXPIRE (7 days)
};
```

> **Note:** JWT logout is "soft" — the token technically remains valid until its `exp` claim. For stricter logout, you would maintain a server-side token blacklist. For an internship project, client-side token removal is sufficient.

