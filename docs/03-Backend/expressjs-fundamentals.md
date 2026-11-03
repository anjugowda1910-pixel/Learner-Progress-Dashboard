# Express.js Fundamentals & Server Architecture

## 1. Introduction
Express.js is a fast, unopinionated, minimalist web framework for Node.js. It provides a robust set of features for web and mobile applications, specifically routing, middleware pipelining, and HTTP utility methods.

---

## 2. The Middleware Pipeline Pattern

At its core, Express is a **routing and middleware web framework** that has minimal functionality of its own: an Express application is essentially a series of middleware function calls.

$$\text{Request} \longrightarrow \text{Middleware 1 (CORS)} \longrightarrow \text{Middleware 2 (JSON Parser)} \longrightarrow \text{Middleware 3 (Auth)} \longrightarrow \text{Route Handler (Controller)} \longrightarrow \text{Response}$$

A middleware function has access to the request object (`req`), the response object (`res`), and the `next` function in the application’s request-response cycle.

```javascript
const exampleMiddleware = (req, res, next) => {
  // Perform tasks or checks
  console.log(`${req.method} request received at ${req.url}`);
  // Pass control to the next middleware in the pipeline
  next();
};
```

---

## 3. Project Usage in Lingotran

In `server/server.js`:
```javascript
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// 1. Cross-Origin Resource Sharing
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// 2. Request Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Modular Route Mounting
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/chapters', require('./routes/chapterRoutes'));
app.use('/api/units', require('./routes/unitRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/activity', require('./routes/activityRoutes'));

// 4. Centralized 404 & Error Handling
app.use((req, res) => res.status(404).json({ success: false, message: 'Resource not found' }));
app.use((err, req, res, next) => res.status(500).json({ success: false, message: err.message }));
```

---

## 4. Key Takeaways
- Express simplifies building REST APIs on top of Node's raw `http` module.
- Middleware functions execute sequentially; calling `next()` is required to proceed.
- Mounting routes modularly keeps the codebase scalable and maintainable.

