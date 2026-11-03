# Security Best Practices

## Security Layers in Our Application

Security is not a single feature — it's implemented in layers across the entire stack.

```
Layer 1: Input Validation (Mongoose schema)
Layer 2: Authentication (JWT + bcrypt)
Layer 3: Authorization (protect middleware + user ownership check)
Layer 4: Data Isolation (userId-scoped queries)
Layer 5: Sensitive Field Protection (select: false, .select('-password'))
Layer 6: Environment Variables (no secrets in code)
```

---

## 1. Never Store Passwords in Plain Text

**Wrong:**
```js
await User.create({ email, password: password }); // plain text!
```

**Correct (using bcrypt pre-save hook):**
```js
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

bcrypt uses a one-way hash — even if the database is breached, passwords cannot be reversed. The salt prevents rainbow table attacks.

---

## 2. Never Commit Secrets to Git

`.env` files contain sensitive data and must **never** be committed:

```bash
# server/.env (NOT in Git — in .gitignore)
JWT_SECRET=lingotran_super_secret_jwt_key_2026_secure
MONGO_URI=mongodb://127.0.0.1:27017/lingotran_dashboard
```

Our `.gitignore` includes:
```
.env
*.env
```

In production, secrets are set as environment variables in the deployment platform (Railway, Render, Heroku) — never hardcoded.

**What if a secret is accidentally committed?**
1. Rotate the secret immediately (generate a new JWT_SECRET)
2. Old tokens signed with the old secret are instantly invalidated
3. Consider the old secret permanently compromised (assume it was read)

---

## 3. Never Return Passwords in API Responses

Two mechanisms protect passwords from leaking:

**Schema level:**
```js
password: { type: String, required: true, select: false }
```
`select: false` means `password` is excluded from all `.find()` results by default.

**Response level:**
```js
// In authController.register:
res.status(201).json({
  success: true,
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email
    // password is NOT included here
  }
});
```

---

## 4. JWT Best Practices

```js
// Short expiry — limits damage from stolen tokens
JWT_EXPIRE=7d

// Strong secret — long, random, never exposed
JWT_SECRET=lingotran_super_secret_jwt_key_2026_secure
```

**Never put sensitive data in the JWT payload:**
```js
// ✅ Safe — only store the user ID
jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

// ❌ Unsafe — payload is Base64 encoded, not encrypted
jwt.sign({ id: user._id, password: user.password }, JWT_SECRET);
```

JWT payloads can be decoded by anyone with the token (they're Base64, not encrypted). Only the **signature** is protected by the secret. Never put passwords, SSNs, or other sensitive data in the payload.

---

## 5. Data Isolation — Learner Can Only See Their Own Data

Every progress and activity query is scoped to `req.user._id`:

```js
// ✅ Correct — learner only sees their progress
const progress = await Progress.find({ userId: req.user._id });

// ❌ Wrong — would expose all learners' data
const progress = await Progress.find({});
```

For the `GET /api/progress/:userId` endpoint (for admin use), we enforce ownership:

```js
if (req.params.userId !== req.user._id.toString()) {
  return res.status(403).json({
    success: false,
    message: 'Access denied — you can only view your own progress'
  });
}
```

---

## 6. CORS — Control Who Can Call Your API

```js
app.use(cors());
```

In production, restrict to your specific frontend domain:

```js
app.use(cors({
  origin: 'https://lingotran-dashboard.vercel.app',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

Without CORS headers, browsers block cross-origin API calls. With a wildcard, any website can call your API. In production, always specify the exact allowed origin.

---

## 7. Input Validation

Never trust user input:

```js
const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  // Check for existing email
  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  // Mongoose schema validates email format and password length
  const user = await User.create({ name, email, password });
  // ...
};
```

---

## 8. HTTP Status Codes — Use Them Correctly

Using correct status codes helps clients (and security tools) understand responses:

| Code | Use |
|---|---|
| 200 | Success |
| 201 | Resource created |
| 400 | Bad request (missing/invalid input) |
| 401 | No or invalid token |
| 403 | Authenticated but not authorized |
| 404 | Resource not found |
| 409 | Conflict (duplicate email) |
| 500 | Unexpected server error |

Never return 200 for errors — it confuses clients and hides security issues.

---

## Security Checklist for This Project

| Item | Status |
|---|---|
| Passwords hashed with bcrypt (cost 10) | ✅ |
| JWT signed with strong secret | ✅ |
| `.env` in `.gitignore` | ✅ |
| `password` excluded from all responses | ✅ |
| All protected routes use `protect` middleware | ✅ |
| Progress/activity scoped to authenticated user | ✅ |
| Cross-learner access rejected with 403 | ✅ |
| CORS enabled (dev: open, prod: restrict) | ✅ |
| Input validation before database operations | ✅ |
| No secrets hardcoded in source files | ✅ |

