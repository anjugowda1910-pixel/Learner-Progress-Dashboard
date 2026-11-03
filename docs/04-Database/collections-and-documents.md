# Collections, Documents, and the MongoDB Data Model

## What is MongoDB?

MongoDB is a **document database** — instead of storing data in rows and columns like SQL databases, it stores data as **JSON-like documents** inside **collections**.

| SQL Concept | MongoDB Equivalent |
|---|---|
| Database | Database |
| Table | Collection |
| Row | Document |
| Column | Field |
| JOIN | `$lookup` aggregation / `populate()` |
| Primary Key | `_id` (ObjectId) |

---

## Documents

A MongoDB **document** is a JSON object:

```json
{
  "_id": "64ab12cd34ef56gh78ij90kl",
  "name": "Alex Rivera",
  "email": "alex@lingotran.com",
  "password": "$2a$10$...",
  "role": "learner",
  "createdAt": "2026-01-15T10:30:00.000Z"
}
```

- **`_id`** is automatically generated (ObjectId — 12-byte unique identifier)
- Fields can be strings, numbers, booleans, arrays, nested objects, or dates
- Documents in the same collection can have different fields (schema-flexible)
- Mongoose adds schema enforcement on top of this flexibility

---

## Collections

A **collection** is a group of related documents — like a folder:

```
lingotran_dashboard database
├── users         (collection)
├── courses       (collection)
├── chapters      (collection)
├── units         (collection)
├── prompts       (collection)
├── progress      (collection)
└── activities    (collection)
```

Our application has **7 collections**, each mapped to a Mongoose model.

---

## ObjectId — The Primary Key

Every document gets a unique `_id` automatically:

```js
ObjectId("64ab12cd34ef56gh78ij90kl")
```

ObjectId is a 12-byte value encoding:
- **4 bytes** — Unix timestamp (when it was created)
- **5 bytes** — Random machine/process identifier
- **3 bytes** — Incrementing counter

This means ObjectIds are:
- **Globally unique** — no collisions across machines
- **Sortable by creation time** — earlier documents have smaller ObjectIds
- **Compact** — stored as 12 bytes, displayed as 24-character hex string

---

## BSON — Binary JSON

MongoDB stores data as **BSON** (Binary JSON), not plain JSON. BSON:
- Adds additional types: Date, ObjectId, Binary, Decimal128
- Is more compact and faster to traverse than JSON strings
- Has a **16MB document size limit per document**

This is why we use referenced ObjectIds instead of embedding unlimited nested arrays.

---

## Our Collections at a Glance

### `users`
```json
{
  "_id": ObjectId,
  "name": "Alex Rivera",
  "email": "alex@lingotran.com",
  "password": "<bcrypt hash>",
  "role": "learner"
}
```

### `courses`
```json
{
  "_id": ObjectId,
  "title": "Spanish A1: Beginner Essentials",
  "targetLanguage": "Spanish",
  "level": "A1",
  "totalUnits": 12
}
```

### `chapters`
```json
{
  "_id": ObjectId,
  "courseId": ObjectId,    ← references courses._id
  "title": "Greetings & Introductions",
  "sequenceOrder": 1
}
```

### `units`
```json
{
  "_id": ObjectId,
  "chapterId": ObjectId,   ← references chapters._id
  "courseId": ObjectId,    ← references courses._id
  "title": "Hello & Goodbye",
  "focusSkill": "speaking",
  "durationMinutes": 15
}
```

### `progress`
```json
{
  "_id": ObjectId,
  "userId": ObjectId,      ← references users._id
  "unitId": ObjectId,      ← references units._id
  "courseId": ObjectId,    ← references courses._id
  "status": "completed",
  "scorePercentage": 85,
  "completedAt": ISODate
}
```

### `activities`
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "unitId": ObjectId,
  "activityType": "unit_completion",
  "scorePercentage": 85,
  "timeSpentSeconds": 420,
  "timestamp": ISODate
}
```

---

## Document vs. Embedded Document vs. Referenced Document

### Embedded (sub-document)
```json
{
  "_id": ObjectId,
  "title": "Chapter 1",
  "units": [                   ← embedded array
    { "title": "Unit 1", "skill": "speaking" },
    { "title": "Unit 2", "skill": "listening" }
  ]
}
```
✅ Fast reads (one query)  
❌ Limited size, can't query sub-documents independently

### Referenced (separate collection)
```json
// chapters collection
{ "_id": ObjectId("ch1"), "title": "Chapter 1" }

// units collection
{ "_id": ObjectId, "chapterId": ObjectId("ch1"), "title": "Unit 1" }
```
✅ Independent querying, scalable, addressable ObjectIds  
❌ Requires JOIN-like operations (`populate`)

We use **references** for our curriculum hierarchy because units and prompts must be queryable independently and linked from `Progress` records.

---

## Querying Collections

```js
// Find all documents
await Course.find();

// Find with filter
await Progress.find({ userId: req.user._id, status: 'completed' });

// Find one by ID
await Unit.findById(req.params.id);

// Count documents
await Progress.countDocuments({ userId, courseId, status: 'completed' });

// Update one
await Progress.findOneAndUpdate(
  { userId, unitId },           // filter
  { status: 'completed' },      // update
  { upsert: true, new: true }   // options
);
```

