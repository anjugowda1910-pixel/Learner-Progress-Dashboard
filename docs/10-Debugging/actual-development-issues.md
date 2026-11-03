# Actual Development Issues & Debugging Case Studies

## 1. Introduction
This document records genuine technical issues encountered during the development of the **Lingotran Learner Progress Dashboard**, following the rigorous engineering framework:
$$\text{Problem} \longrightarrow \text{Investigation} \longrightarrow \text{Root Cause} \longrightarrow \text{Fix} \longrightarrow \text{Key Learning}$$

---

## 2. Issue 1: Port 5000 Collision by Zombie Node Process (False 404 on API Routes)

### 2.1 The Problem
After implementing and mounting the authentication routes (`app.use('/api/auth', require('./routes/authRoutes'))`) in `server/server.js`, sending a valid `POST /api/auth/login` request unexpectedly failed with:
```json
{
  "success": false,
  "message": "Resource not found: /api/auth/login"
}
```
HTTP status code: **404 Not Found**.

### 2.2 The Investigation
1. Inspected `server/routes/authRoutes.js` and `server/controllers/authController.js` to ensure route names and exported handlers were spelled correctly.
2. Verified that `node -e "require('./routes/authRoutes')"` loaded without syntax errors.
3. Inspected active TCP socket listeners on Windows PowerShell:
   ```powershell
   Get-NetTCPConnection -LocalPort 5000
   ```
   Discovered that port 5000 was already in the `Listen` state with PID `23424`.
4. Queried running Node.js processes:
   ```powershell
   Get-Process -Name node | Select-Object Id, ProcessName, Path
   ```
   Identified that an earlier background task had launched an instance of `node server.js` that was still listening on port 5000.

### 2.3 Root Cause
When our new background test was launched, it attempted to bind to port 5000. However, the older Node process (started during Phase 2 before `authRoutes` existed) had not terminated and was still accepting TCP connections on port 5000. As a result, incoming HTTP requests were routed to the *old in-memory Express router*, which lacked the newly added `/api/auth` endpoints and correctly returned a 404 response.

### 2.4 The Fix
1. Terminated the orphaned process immediately:
   ```powershell
   Stop-Process -Id 23424 -Force
   ```
2. Implemented automated process cleanup logic into test runners and script lifecycles:
   ```powershell
   $conn = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue;
   if ($conn) { Stop-Process -Id $conn.OwningProcess -Force }
   ```

### 2.5 Key Learning
- **Never assume a port is free:** In development environments where servers run in background jobs, always verify port availability before testing.
- **Differentiate between Code Bugs and Deployment State:** A 404 error does not necessarily mean code is missing from the file on disk; it means the *currently running process* does not have the route registered.

---

## 3. Issue 2: Sandboxed EACCES Localhost Socket Binding Restrictions

### 3.1 The Problem
When running initial connection checks against MongoDB (`mongodb://127.0.0.1:27017/lingotran_dashboard`) inside standard sandboxed commands, Mongoose threw:
```text
MongoServerSelectionError: connect EACCES 127.0.0.1:27017
```

### 3.2 The Investigation
1. Checked if MongoDB was installed on the operating system:
   Confirmed `C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe` and `mongosh` version 2.13.0 were present.
2. Verified the error code: `EACCES` is an OS-level permission / socket binding denial, distinct from `ECONNREFUSED` (which indicates the service is not running).
3. Evaluated sandbox network restrictions: By design, standard sandbox execution prevents arbitrary network socket creation and outbound local loopback binding unless elevated.

### 3.3 Root Cause
The development sandbox environment enforces strict network isolation. Connecting to a local MongoDB daemon requires operating system loopback socket permissions.

### 3.4 The Fix
1. Configured database tests, server bindings, and seed scripts to execute with necessary environment permissions (`BypassSandbox: true`).
2. Confirmed successful connection:
   ```text
   [MongoDB] Database connected successfully: 127.0.0.1:27017
   ```

### 3.5 Key Learning
- **Distinguish Network Error Codes:** `ECONNREFUSED` means the daemon is offline; `EACCES` means the security policy blocked socket creation.
- Keep application code cleanly separated from environment privileges.

