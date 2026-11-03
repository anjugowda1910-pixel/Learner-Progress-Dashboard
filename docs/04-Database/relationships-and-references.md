# Relationships and References in MongoDB

## The Challenge: Connecting Related Data

In our app, a `Progress` record must know:
- **Which learner** completed the unit → reference to `users`
- **Which unit** was completed → reference to `units`
- **Which course** it belongs to → reference to `courses`

MongoDB is not a relational database, but it can represent relationships using **ObjectId references** — essentially storing the `_id` of a related document as a field.

---

## Types of Relationships

### One-to-One
One document relates to exactly one other document.

*Example:* A learner has one profile.

```json
// users collection
{ "_id": ObjectId("user1"), "name": "Alex", "profileId": ObjectId("profile1") }
```

### One-to-Many
One document relates to many others.

*Example:* One Course has many Chapters.

```json
// courses collection
{ "_id": ObjectId("course1"), "title": "Spanish A1" }

// chapters collection (multiple documents reference the same course)
{ "_id": ObjectId, "courseId": ObjectId("course1"), "title": "Greetings" }
{ "_id": ObjectId, "courseId": ObjectId("course1"), "title": "Food & Dining" }
{ "_id": ObjectId, "courseId": ObjectId("course1"), "title": "Travel" }
```

### Many-to-Many
Many documents relate to many others.

*Example:* Many learners can enroll in many courses. (Not needed in our current app, but common in LMS platforms.)

```json
// enrollments collection (junction)
{ "userId": ObjectId, "courseId": ObjectId, "enrolledAt": Date }
```

---

## Our Reference Graph

```
users ─────────────────────────────────────────────┐
   │                                                ↓
courses → chapters → units → prompts          progress (userId, unitId, courseId)
              │         │                          activities (userId, unitId)
              └─────────┘
            (units reference both chapterId AND courseId for efficiency)
```

Why does `Unit` store both `chapterId` AND `courseId`?

When querying "all units for this course" on the dashboard page, we need to filter by `courseId`. If `Unit` only stored `chapterId`, we'd have to:
1. Find all chapters for the course
2. Then find all units for each chapter

With `courseId` on `Unit`, it's a single query: `Unit.find({ courseId })`. This is a **denormalization** trade-off — slight data redundancy for much better query performance.

---

## Mongoose `populate()` — The JOIN Equivalent

Mongoose's `populate()` method automatically replaces an ObjectId field with the full document it references.

### Example: Get a unit with its prompts

```js
// Without populate: unitId is just an ObjectId string
const progress = await Progress.findOne({ userId });
// progress.unitId = "64ab12cd34ef56gh78ij90kl"  ← just an ID

// With populate: unitId becomes the full Unit document
const progress = await Progress.findOne({ userId })
  .populate('unitId', 'title focusSkill durationMinutes');
// progress.unitId = { title: "Hello & Goodbye", focusSkill: "speaking", ... }
```

The second argument to `populate()` is a **field projection** — only return these fields from the referenced document (more efficient than loading everything).

### Multi-level populate

```js
const chapter = await Chapter.findById(id)
  .populate({
    path: 'courseId',
    select: 'title level'
  });
```

### Populating arrays

```js
const unit = await Unit.findById(id);
const prompts = await Prompt.find({ unitId: unit._id });
// Not a direct populate — we query the Prompt collection separately
```

---

## How `populate()` Works Under the Hood

`populate()` is NOT a real database JOIN — it makes **two separate queries**:

1. First query: Find the `Progress` document → gets `unitId = ObjectId("64ab...")`
2. Second query: `db.units.find({ _id: { $in: ["64ab..."] } })` → fetches unit data

Mongoose then merges the results in JavaScript memory. This is important to understand when optimizing performance — excessive `populate()` calls on large datasets can be slow.

---

## Compound Index on Progress

Our `Progress` model has a **unique compound index**:

```js
progressSchema.index({ userId: 1, unitId: 1 }, { unique: true });
```

This enforces: **one learner can have only one progress record per unit**. If you try to insert a duplicate `{ userId, unitId }` pair, MongoDB throws a duplicate key error.

This is why `findOneAndUpdate` with `{ upsert: true }` works correctly — instead of inserting a duplicate, it finds the existing record and updates it.

---

## Query Index for Performance

```js
progressSchema.index({ userId: 1, courseId: 1, status: 1 });
activitySchema.index({ userId: 1, timestamp: -1 });
```

**Why `-1` for timestamp?** We always query activities in reverse chronological order (newest first). Index direction matters:
- `1` = ascending (A→Z, oldest→newest)
- `-1` = descending (Z→A, newest→oldest)

Matching the index direction to query direction makes the database return results without sorting.

---

## Embedding vs. Referencing — Decision Guide

| Factor | Embed | Reference |
|---|---|---|
| Data always fetched together | ✅ | ❌ |
| Data size bounded (small) | ✅ | ❌ |
| Data queried independently | ❌ | ✅ |
| Data updated independently | ❌ | ✅ |
| Referenced from other collections | ❌ | ✅ |
| Unlimited growth potential | ❌ | ✅ |

**Our decision:** Units and Prompts grow unboundedly (Lingotran adds more over time), must be queried independently, and `Progress` must reference individual units → **always reference, never embed**.

