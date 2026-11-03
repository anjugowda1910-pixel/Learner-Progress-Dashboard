# Authentication vs. Authorization

## 1. Introduction
Although frequently confused, **Authentication (AuthN)** and **Authorization (AuthZ)** represent two completely distinct security layers within full-stack applications.

---

## 2. Conceptual Comparison

| Dimension | Authentication (AuthN) | Authorization (AuthZ) |
| :--- | :--- | :--- |
| **Core Question** | *"Who are you?"* | *"What are you allowed to do?"* |
| **Mechanism** | Email, password, bcrypt verification, JWT issuance | Role checking, Ownership verification (`req.user.id === targetId`) |
| **Failure Code** | **HTTP 401 Unauthorized** | **HTTP 403 Forbidden** |
| **Example in App** | Alex logs in with `alex@lingotran.com` and password | Alex attempts to fetch another user's progress report |

---

## 3. Implementation in Lingotran

### 3.1 Authentication Enforcement (`server/middleware/authMiddleware.js`)
Validates that incoming requests possess a cryptographically authentic JWT:
```javascript
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = await User.findById(decoded.id).select('-password');
if (!req.user) {
  return res.status(401).json({ success: false, message: 'Not authorized' });
}
```

### 3.2 Authorization Enforcement (`server/controllers/progressController.js`)
Validates that the authenticated learner is allowed to view the requested data:
```javascript
// Cross-learner privacy guard
if (req.user._id.toString() !== req.params.userId && req.user.role !== 'admin') {
  return res.status(403).json({
    success: false,
    message: 'Access forbidden: You can only access your own learning progress'
  });
}
```

---

## 4. Key Takeaways
- Always authenticate first before authorizing.
- 401 means the server cannot verify your identity; 402/403 means your identity is known, but you lack permissions.
- Learner isolation protects privacy by blocking unauthorized horizontal privilege escalation.

