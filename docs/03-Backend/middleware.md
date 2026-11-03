# Middleware in Express.js

## What is Middleware?

Middleware is a function that sits **between** the incoming request and the final route handler. It can:
- Read or modify `req` and `res`
- End the request/response cycle (by calling `res.json()`)
- Pass control to the next function (by calling `next()`)

```
Request → [middleware 1] → [middleware 2] → [controller] → Response
```

**Real-world analogy:** Like airport security. Before you board the plane (reach the controller), you must pass through the metal detector (auth middleware). If you fail the check, you're turned away (401 response) — you never reach the gate.

---

## Middleware Function Signature

```js
const myMiddleware = (req, res, next) => {
  // do something
  next(); // pass to next middleware or controller
};
```

The three parameters:
- `req` — the incoming HTTP request
- `res` — the outgoing HTTP response
- `next` — a function to call to continue the chain

---

## Our Auth Middleware

`server/middleware/authMiddleware.js`:

```js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // 1. Check Authorization header
  if (req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // 2. No token → reject immediately
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized — no token'
    });
  }

  try {
    // 3. Verify token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Look up user in database (confirms account still exists)
    req.user = await User.findById(decoded.id).select('-password');

    // 5. Continue to controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized — invalid token'
    });
  }
};

module.exports = { protect };
```

**Step-by-step:**
1. Extract the Bearer token from the `Authorization` header
2. Reject immediately if missing
3. Use `jwt.verify()` to check signature + expiry
4. Load the user from MongoDB (proves account hasn't been deleted)
5. Attach user to `req.user` so every controller can access it
6. Call `next()` to continue

---

## Global Middleware (Applied to All Routes)

Registered in `server.js` before any routes:

```js
app.use(cors());          // Allow cross-origin requests from React (port 5173)
app.use(express.json());  // Parse JSON body → req.body
```

### `cors()`
The browser blocks JavaScript requests to a different domain/port by default (CORS policy). `cors()` middleware adds HTTP headers telling the browser: *"It's okay for requests from localhost:5173 to reach localhost:5000."*

### `express.json()`
Without this, `req.body` would be `undefined` for POST/PUT requests. This middleware reads the raw JSON string from the request body and parses it into a JavaScript object.

---

## Route-Level Middleware

Applied to specific routes only:

```js
router.get('/summary', protect, getDashboardSummary);
//                     ↑
//          runs BEFORE getDashboardSummary
```

```js
router.post('/login', login);
//          No `protect` here — login doesn't require a token
```

---

## Error-Handling Middleware

Express recognizes a 4-parameter middleware function as an error handler:

```js
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});
```

This catches any error thrown in a route handler when you call `next(error)` or when an unhandled promise rejection reaches Express.

---

## Middleware Execution Order — Critical Rule

Order matters. These two are NOT the same:

```js
// ✅ Correct: parse body BEFORE routes read req.body
app.use(express.json());
app.use('/api/auth', authRoutes);

// ❌ Wrong: routes run before body is parsed
app.use('/api/auth', authRoutes);
app.use(express.json()); // too late!
```

---

## Middleware Chain Summary

```
All Requests:
  → cors()
  → express.json()
  → Routes

Protected Routes additionally:
  → protect (auth check)
  → Controller

Errors:
  → Global error handler (4-param)
```

---

## Custom Middleware Pattern

You can write any middleware for cross-cutting concerns:

```js
// Request logger
const logger = (req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
  next();
};

app.use(logger);
```

This is how production frameworks like Morgan work — they're just middleware functions.

