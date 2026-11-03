# CRUD Operations in MongoDB and Mongoose

## What is CRUD?

**CRUD** stands for the four fundamental database operations:

| Letter | Operation | SQL | MongoDB | HTTP Method |
|---|---|---|---|---|
| **C** | Create | INSERT | `insertOne` / `create` | POST |
| **R** | Read | SELECT | `find` / `findOne` | GET |
| **U** | Update | UPDATE | `updateOne` / `findOneAndUpdate` | PUT / PATCH |
| **D** | Delete | DELETE | `deleteOne` | DELETE |

Every feature in our application maps to one or more CRUD operations.

---

## CREATE — Inserting Documents

### `Model.create(data)`
```js
// Register a new user
const user = await User.create({
  name: 'Alex Rivera',
  email: 'alex@lingotran.com',
  password: 'password123'  // bcrypt pre-save hook hashes this automatically
});
// Returns: the newly created document with _id assigned
```

### `new Model(data).save()`
Equivalent to `.create()` but lets you run code before saving:
```js
const activity = new Activity({ userId, unitId, activityType: 'unit_completion' });
await activity.save();
```

### Seed script creates in sequence
```js
const course = await Course.create({ title: 'Spanish A1', totalUnits: 12 });
const chapter = await Chapter.create({ courseId: course._id, title: 'Greetings' });
const unit = await Unit.create({ chapterId: chapter._id, courseId: course._id, ... });
```

Note: `course._id` is available immediately after `create()` — no need to query again.

---

## READ — Querying Documents

### `Model.find(filter)`
Returns an **array** of matching documents (empty array if none found):
```js
// All courses
const courses = await Course.find();

// All completed progress records for a learner
const completed = await Progress.find({
  userId: req.user._id,
  status: 'completed'
});

// With field projection (only return specific fields)
const units = await Unit.find({ courseId }, 'title focusSkill durationMinutes');
```

### `Model.findById(id)`
Returns a **single document** by `_id` (or `null` if not found):
```js
const course = await Course.findById(req.params.id);
if (!course) {
  return res.status(404).json({ message: 'Course not found' });
}
```

### `Model.findOne(filter)`
Returns the **first matching document** (or `null`):
```js
const progress = await Progress.findOne({ userId, unitId });
```

### `Model.countDocuments(filter)`
Returns a number — does NOT load documents into memory:
```js
const completedCount = await Progress.countDocuments({
  userId,
  courseId,
  status: 'completed'
});
// Much more efficient than: (await Progress.find({...})).length
```

### Chaining Methods
```js
const activities = await Activity.find({ userId })
  .sort({ timestamp: -1 })    // newest first
  .limit(10)                  // only 10 results
  .populate('unitId', 'title focusSkill');
```

---

## UPDATE — Modifying Documents

### `Model.findOneAndUpdate(filter, update, options)`
Our most-used update operation (the "upsert" pattern):

```js
const progress = await Progress.findOneAndUpdate(
  { userId, unitId },           // filter: find this record
  {
    status: 'completed',
    scorePercentage: 85,
    completedAt: new Date()
  },
  {
    upsert: true,   // create if not found
    new: true       // return updated document (not old)
  }
);
```

**Options explained:**
- `upsert: true` — If no document matches the filter, INSERT a new one. If it exists, UPDATE it. This eliminates the need for a separate "check if exists → insert or update" logic.
- `new: true` — Return the document **after** the update. Without this, Mongoose returns the document as it was **before** the update.

### Update Operators
```js
await User.findByIdAndUpdate(userId, {
  $set: { name: 'New Name' },        // set specific fields
  $inc: { loginCount: 1 },           // increment a number
  $push: { badges: 'first_lesson' }  // push to an array
});
```

---

## DELETE — Removing Documents

### `Model.findByIdAndDelete(id)`
```js
await Activity.findByIdAndDelete(req.params.id);
```

### `Model.deleteMany(filter)`
```js
// Used in seed script to clear existing data
await Progress.deleteMany({});
await Activity.deleteMany({});
```

---

## CRUD in Our Application

| Feature | CRUD Operations |
|---|---|
| Register | CREATE user |
| Login | READ user by email, verify password |
| View courses | READ all courses |
| View chapter hierarchy | READ chapters + units for a course |
| Open unit (prompts) | READ prompts for a unit |
| Submit unit answers | UPDATE (upsert) progress, CREATE activity |
| Dashboard summary | READ + COUNT progress records |
| Recent activity feed | READ activities, sorted by time |
| Seed script reset | DELETE all + CREATE new records |

---

## Error Handling for CRUD Operations

```js
try {
  const unit = await Unit.findById(req.params.id);

  // findById returns null if not found (not an error)
  if (!unit) {
    return res.status(404).json({ success: false, message: 'Unit not found' });
  }

  res.json({ success: true, data: unit });
} catch (error) {
  // CastError: invalid ObjectId format (e.g., "abc" instead of 24-char hex)
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  res.status(500).json({ success: false, message: error.message });
}
```

### Common Mongoose Errors
| Error | Cause | Fix |
|---|---|---|
| `CastError` | Invalid ObjectId format | Validate ID before query |
| `ValidationError` | Schema constraint violated | Check required fields |
| `MongoServerError E11000` | Duplicate unique index | Handle with try/catch, return 409 |
| `MongoNetworkError` | MongoDB not running | Start mongod daemon |

