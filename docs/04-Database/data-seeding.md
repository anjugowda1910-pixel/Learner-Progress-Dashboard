# Data Seeding

## What is Database Seeding?

**Seeding** is the process of populating a database with initial or sample data. In development, we need realistic data to test features without manually clicking through the UI dozens of times.

Our seed script (`server/seeds/seedData.js`) creates:
- 1 course with 3 chapters and 12 units
- 4 sample prompts (one per skill)
- 1 demo learner account (Alex Rivera)
- 7 completed, 3 in-progress, 2 yet-to-start progress records → 58% overall
- 5 activity log entries

---

## Why Seed Before Development?

| Without Seeding | With Seeding |
|---|---|
| Empty database — nothing to see | Realistic data immediately available |
| Must manually create accounts | Demo login pre-configured |
| Cannot test progress calculations | 58% baseline for testing recalculation |
| Cannot test filtering | Mix of all 3 status types ready |
| Test results depend on your manual entries | Reproducible, consistent baseline |

---

## The Seed Script Structure

```js
// server/seeds/seedData.js
const seedData = async () => {
  // 1. Connect to database
  await mongoose.connect(process.env.MONGO_URI);

  // 2. Clear existing data (order matters — delete dependents first)
  await Activity.deleteMany({});
  await Progress.deleteMany({});
  await Prompt.deleteMany({});
  await Unit.deleteMany({});
  await Chapter.deleteMany({});
  await Course.deleteMany({});
  await User.deleteMany({});

  // 3. Create course
  const course = await Course.create({ title: 'Spanish A1: Beginner Essentials', ... });

  // 4. Create chapters (reference course._id)
  const chapter1 = await Chapter.create({ courseId: course._id, ... });

  // 5. Create units (reference chapter._id and course._id)
  const unit1 = await Unit.create({ chapterId: chapter1._id, courseId: course._id, ... });

  // 6. Create user (password is auto-hashed by pre-save hook)
  const user = await User.create({ name: 'Alex Rivera', email: 'alex@lingotran.com', password: 'password123' });

  // 7. Create progress records (simulate learning history)
  await Progress.create({ userId: user._id, unitId: unit1._id, courseId: course._id, status: 'completed', scorePercentage: 90 });

  // 8. Create activities
  await Activity.create({ userId: user._id, unitId: unit1._id, ... });

  // 9. Disconnect
  await mongoose.disconnect();
  console.log('✅ Seed complete');
};
```

---

## Deletion Order — Why It Matters

We delete **dependents before parents** to avoid orphaned documents:

```
Delete order:
  activities → progress → prompts → units → chapters → courses → users

Create order (reverse):
  users → courses → chapters → units → prompts → progress → activities
```

If you deleted `units` before `progress`, the `Progress` documents would still reference ObjectIds of units that no longer exist (orphaned references). While MongoDB doesn't enforce referential integrity like SQL, it's good practice to keep data clean.

---

## The `npm run seed` Command

The seed script is wired as an npm script in `server/package.json`:

```json
{
  "scripts": {
    "seed": "node seeds/seedData.js",
    "dev": "nodemon server.js"
  }
}
```

Running from the `server/` directory:
```bash
npm run seed
```

**Expected output:**
```
Connected to MongoDB
Clearing existing data...
Creating course...
Creating chapters...
Creating units...
Creating prompts...
Creating user...
Password will be hashed by pre-save hook
Creating progress records...
Creating activity logs...
✅ Seed complete. Database ready.
  Course: Spanish A1: Beginner Essentials (12 units)
  Demo learner: alex@lingotran.com / password123
  Overall progress: 58% (7 completed, 3 in-progress, 2 yet-to-start)
MongoDB disconnected
```

---

## When to Re-Seed

Re-run `npm run seed` whenever:
1. **After running tests that modify data** — tests that mark units complete change the 58% baseline
2. **After schema changes** — old documents may not have new required fields
3. **When onboarding a new developer** — gives them a consistent starting point
4. **When demoing the app** — ensures the demo account has clean, predictable state

---

## Seed Data vs. Production Data

| Seed Data | Production Data |
|---|---|
| Created by developers | Created by real users |
| Deleted and recreated freely | Never deleted without user consent |
| Mock/fake (Alex Rivera) | Real learner accounts |
| Committed to Git (schema) | Never committed to Git |
| Used in development/testing only | Lives in production database only |

Our seed script is committed to Git — it's part of the codebase. But the actual **data files** (`data/db/`) are in `.gitignore` and never committed.

---

## Idempotency — Running Seed Multiple Times Safely

Our seed script starts by deleting all existing data (`deleteMany({})`). This makes it **idempotent** — running it 10 times produces the same result as running it once.

Without the delete step:
```
Run 1: 12 units, 1 user, 7 progress records
Run 2: 24 units, 2 users, 14 progress records ← duplicates!
Run 3: 36 units, 3 users, 21 progress records ← broken
```

With the delete step:
```
Run 1: 12 units, 1 user, 7 progress records  ← clean
Run 2: 12 units, 1 user, 7 progress records  ← same
Run 3: 12 units, 1 user, 7 progress records  ← consistent
```

