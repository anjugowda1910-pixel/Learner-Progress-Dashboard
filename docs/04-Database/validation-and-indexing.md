# Validation and Indexing in MongoDB

## Schema Validation with Mongoose

MongoDB itself is schema-flexible — you can insert any document into any collection. Mongoose adds a **validation layer** that enforces your schema rules before any data reaches the database.

### Types of Validation

#### 1. Type Validation
```js
const courseSchema = new mongoose.Schema({
  totalUnits: { type: Number },  // Must be a Number, not a string
  title: { type: String }        // Must be a String
});
```

#### 2. Required Fields
```js
const userSchema = new mongoose.Schema({
  email: { type: String, required: [true, 'Email is required'] },
  name:  { type: String, required: true }
});
```
If you call `User.create({ name: 'Alex' })` without `email`, Mongoose throws a `ValidationError` before touching the database.

#### 3. Enum Validation
```js
const unitSchema = new mongoose.Schema({
  focusSkill: {
    type: String,
    enum: ['speaking', 'listening', 'reading', 'writing'],
    required: true
  }
});
```
Any value outside the allowed list throws a `ValidationError`.

#### 4. String Constraints
```js
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    lowercase: true,   // auto-converts to lowercase before saving
    trim: true,        // removes leading/trailing whitespace
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  }
});
```

#### 5. Number Constraints
```js
const progressSchema = new mongoose.Schema({
  scorePercentage: {
    type: Number,
    min: [0, 'Score cannot be negative'],
    max: [100, 'Score cannot exceed 100'],
    default: 0
  }
});
```

#### 6. Default Values
```js
const activitySchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  activityType: { type: String, default: 'lesson_start' }
});
```

---

## Select: false — Hiding Sensitive Fields

```js
const userSchema = new mongoose.Schema({
  password: { type: String, required: true, select: false }
});
```

`select: false` means the `password` field is **excluded by default** from all queries. Without this, every `User.find()` call would return password hashes — a security risk.

To explicitly include it when needed (e.g., during login):
```js
const user = await User.findOne({ email }).select('+password');
```

---

## Timestamps — Automatic `createdAt` and `updatedAt`

```js
const courseSchema = new mongoose.Schema({ ... }, {
  timestamps: true  // adds createdAt and updatedAt automatically
});
```

Mongoose manages these fields — `createdAt` is set on insert, `updatedAt` is updated on every save or update operation.

---

## Indexes — Making Queries Fast

An **index** is a data structure that MongoDB maintains alongside a collection to make specific queries faster. Without indexes, MongoDB performs a **collection scan** — reading every document one by one.

**Analogy:** Like the index at the back of a textbook. Instead of reading every page to find "JWT", you look up "J" in the index and jump directly to page 47.

### Single Field Index
```js
// Automatically created by Mongoose when you use `unique: true`
email: { type: String, unique: true }
// Creates: { email: 1 } index
```

Querying by email now takes O(log n) instead of O(n).

### Compound Index
An index on **multiple fields** together:

```js
// In Progress model
progressSchema.index({ userId: 1, unitId: 1 }, { unique: true });
progressSchema.index({ userId: 1, courseId: 1, status: 1 });
```

The compound index `{ userId, courseId, status }` means this query is ultra-fast:
```js
await Progress.countDocuments({ userId, courseId, status: 'completed' });
```

**Index field order matters:** A compound index on `{ userId, courseId }` can answer queries for:
- `{ userId }` alone ✅ (uses the index)
- `{ userId, courseId }` ✅ (uses the index)
- `{ courseId }` alone ❌ (cannot use this index efficiently)

### Unique Index
Enforces uniqueness at the database level:
```js
progressSchema.index({ userId: 1, unitId: 1 }, { unique: true });
```

If you try to insert two progress records for the same `(userId, unitId)` pair, MongoDB rejects the second with `MongoServerError E11000 duplicate key`.

### Sort Index Direction
```js
activitySchema.index({ userId: 1, timestamp: -1 });
```
- `1` = ascending sort
- `-1` = descending sort

We always retrieve activities in newest-first order (`sort({ timestamp: -1 })`). Making the index descending on `timestamp` means MongoDB returns results in the correct order **without sorting** — saving CPU cycles.

---

## Our Index Summary

| Model | Index | Purpose |
|---|---|---|
| `User` | `{ email: 1 }` unique | Fast login lookup; prevent duplicate accounts |
| `Chapter` | `{ courseId: 1, sequenceOrder: 1 }` | Fast ordered chapter list per course |
| `Unit` | `{ chapterId: 1, sequenceOrder: 1 }` | Fast ordered unit list per chapter |
| `Progress` | `{ userId: 1, unitId: 1 }` unique | Prevent duplicate progress records |
| `Progress` | `{ userId: 1, courseId: 1, status: 1 }` | Fast dashboard aggregations |
| `Activity` | `{ userId: 1, timestamp: -1 }` | Fast recent activity feed |

---

## Pre-save Hooks — Custom Logic Before Saving

```js
// server/models/User.js
userSchema.pre('save', async function (next) {
  // Only hash if password was modified (avoid re-hashing on every save)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

`pre('save')` runs automatically **before** any `.save()` call. This guarantees the password is always hashed — the controller never needs to manually call bcrypt.

### Instance Methods

```js
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

`comparePassword` is available on any User document instance:
```js
const user = await User.findOne({ email }).select('+password');
const isMatch = await user.comparePassword(req.body.password);
```

---

## Validation Flow Diagram

```
Controller calls Model.create(data)
         ↓
Mongoose Schema Validation
  ✅ All required fields present?
  ✅ Types correct?
  ✅ Enum values valid?
  ✅ String patterns match?
         ↓
Pre-save Hook (hash password)
         ↓
Mongoose sends to MongoDB
         ↓
Database Index Checks
  ✅ No unique constraint violations?
         ↓
Document Written to Disk
         ↓
Mongoose returns saved document
```

