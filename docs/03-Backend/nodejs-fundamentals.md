# Node.js Fundamentals

## 1. Introduction
Node.js is an open-source, cross-platform JavaScript runtime environment that executes JavaScript code outside a web browser. Built on Google Chrome's V8 JavaScript engine, it enables developers to build scalable server-side network applications using JavaScript.

## 2. Purpose
Prior to Node.js, JavaScript ran exclusively in web browsers. Building a full-stack application required learning two languages (e.g., Python/Java for the backend and JavaScript for the frontend). Node.js unifies web application development around a single language, allowing code sharing, consistent data formats (JSON), and seamless context switching.

## 3. Working: Event-Driven & Non-Blocking I/O
Node.js operates on a single-threaded event loop architecture:
1. **Call Stack:** Executes synchronous operations sequentially.
2. **Node.js APIs & Thread Pool (`libuv`):** Handles asynchronous I/O tasks (database queries, network requests, disk reads) in the background without blocking the main execution thread.
3. **Event Loop:** Continuously checks if the call stack is empty. When empty, it pushes completed callbacks from the Task/Microtask Queue onto the Call Stack.

```
       ┌────────────────────────┐
       │     Incoming Request   │
       └───────────┬────────────┘
                   │
                   ▼
       ┌────────────────────────┐
       │   Call Stack (V8 Engine)│ ──(Non-blocking I/O)──► ┌────────────────┐
       └───────────┬────────────┘                         │ libuv Worker   │
                   ▲                                      │ Thread Pool    │
                   │                                      │ (File/DB/Net)  │
             (Event Loop)                                 └───────┬────────┘
                   │                                              │
                   └──────── Queue (Callbacks ready) ◄────────────┘
```

## 4. Project Usage
In the **Lingotran Learner Progress Dashboard**:
- Node.js hosts our Express API server on `localhost:5000`.
- Asynchronous database operations (`await mongoose.connect()`, `await User.find()`) run without blocking incoming HTTP requests from other learners.

## 5. Implementation
In `server/server.js`:
```javascript
const express = require('express');
const app = express();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Express] Server running on http://localhost:${PORT}`);
});
```

## 6. Execution
When running `node server.js`:
1. V8 compiles and executes the top-level script synchronously.
2. Express registers routing handlers and middleware in memory.
3. Node binds to port 5000 via the OS networking stack.
4. The event loop waits for incoming TCP socket connections.

## 7. Data Flow
$$\text{Client HTTP Request} \longrightarrow \text{OS TCP Socket} \longrightarrow \text{Node.js Event Loop} \longrightarrow \text{Express Handler} \longrightarrow \text{Response}$$

## 8. Practical Example
```javascript
// Synchronous vs Asynchronous Demonstration
console.log("1. Application starting...");

setTimeout(() => {
  console.log("3. Non-blocking timer finished after 1 second");
}, 1000);

console.log("2. Application listener established immediately");
```
Output:
```
1. Application starting...
2. Application listener established immediately
3. Non-blocking timer finished after 1 second
```

## 9. Common Mistakes to Avoid
- **Blocking the Event Loop:** Running CPU-heavy algorithms (e.g., synchronous cryptographic hashes `bcrypt.hashSync` on large data) synchronously on the main thread, freezing all users. Always use asynchronous methods (`await bcrypt.hash`).
- **Uncaught Promise Rejections:** Forgetting `try/catch` or `.catch()` in `async/await` functions, which can crash the Node process.

## 10. Mentor Interview Questions & Answers
**Q1: How can Node.js handle thousands of concurrent connections if it is single-threaded?**  
*Answer:* Node.js uses a single thread for JavaScript execution, but offloads asynchronous I/O operations (file reading, network calls, database queries) to the OS kernel or the `libuv` C++ thread pool. While waiting for a database query to return, the main thread continues serving other incoming requests.

**Q2: What is the difference between `process.nextTick()` and `setImmediate()`?**  
*Answer:* `process.nextTick()` fires immediately after the current operation completes, before the event loop continues. `setImmediate()` executes on the subsequent cycle/check phase of the event loop.

## 11. Key Takeaways
- Node.js brings high-performance, asynchronous JavaScript to the server.
- The single-threaded Event Loop handles concurrency through non-blocking I/O.
- Non-blocking asynchronous patterns (`async/await`) are essential to maintain responsiveness.

