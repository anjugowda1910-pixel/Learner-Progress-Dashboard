# Recent Activity Feature

## What is the Activity Feed?

The **Recent Activity Feed** shows a chronological history of a learner's completed learning sessions. Each entry represents one interaction with a unit (starting, completing, or reviewing).

**Purpose:**
- Shows learners what they worked on recently
- Provides motivation ("You completed 3 units today!")
- Gives mentors visibility into learning patterns

---

## Activity Model

`server/models/Activity.js`:

```js
const activitySchema = new mongoose.Schema({
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  unitId:           { type: mongoose.Schema.Types.ObjectId, ref: 'Unit' },
  courseId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  activityType:     { type: String, enum: ['lesson_start', 'unit_completion', 'review'] },
  skill:            { type: String, enum: ['speaking', 'listening', 'reading', 'writing'] },
  scorePercentage:  { type: Number, min: 0, max: 100 },
  timeSpentSeconds: { type: Number, default: 0 },
  timestamp:        { type: Date, default: Date.now }
}, { timestamps: true });

activitySchema.index({ userId: 1, timestamp: -1 });
```

**Index direction:** `{ timestamp: -1 }` because we always query newest-first. The descending index avoids a sort step.

---

## When Activities are Created

Activities are automatically created when a learner updates their progress:

```js
// In progressController.updateUnitProgress:
if (status === 'completed' || status === 'in_progress') {
  const unit = await Unit.findById(unitId);
  await Activity.create({
    userId: req.user._id,
    unitId,
    courseId: unit.courseId,
    activityType: status === 'completed' ? 'unit_completion' : 'lesson_start',
    skill: unit.focusSkill,
    scorePercentage,
    timeSpentSeconds: req.body.timeSpentSeconds || 0
  });
}
```

The controller doesn't need to explicitly call a separate activity endpoint — it's handled as a side effect of updating progress.

---

## API Endpoint

```
GET /api/activity/me
```

Returns the 10 most recent activities for the authenticated learner, with the unit title populated:

```js
const getMyActivities = async (req, res) => {
  const activities = await Activity.find({ userId: req.user._id })
    .sort({ timestamp: -1 })
    .limit(10)
    .populate('unitId', 'title focusSkill');

  res.status(200).json({ success: true, data: activities });
};
```

**Example response:**
```json
[
  {
    "_id": "...",
    "activityType": "unit_completion",
    "skill": "speaking",
    "scorePercentage": 90,
    "unitId": { "title": "Hello & Goodbye", "focusSkill": "speaking" },
    "timestamp": "2026-11-03T08:15:00Z"
  },
  ...
]
```

---

## RecentActivityFeed Component

```jsx
const RecentActivityFeed = ({ activities }) => {
  const formatRelativeTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp);
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  if (!activities?.length) {
    return <p>No activity yet. Start your first unit!</p>;
  }

  return (
    <div className="card">
      <h3>Recent Activity</h3>
      {activities.map(activity => (
        <div key={activity._id} className="activity-row">
          <SkillBadge skill={activity.skill} />
          <span className="activity-title">
            {activity.unitId?.title || 'Unknown unit'}
          </span>
          <span className="activity-score">{activity.scorePercentage}%</span>
          <span className="activity-time">
            {formatRelativeTime(activity.timestamp)}
          </span>
        </div>
      ))}
    </div>
  );
};
```

---

## Seed Data Activities

The seed script creates 5 sample activities for Alex Rivera to populate the feed:

```js
await Activity.create([
  { userId, unitId: units[0]._id, activityType: 'unit_completion', skill: 'speaking', scorePercentage: 90 },
  { userId, unitId: units[1]._id, activityType: 'unit_completion', skill: 'listening', scorePercentage: 75 },
  { userId, unitId: units[2]._id, activityType: 'unit_completion', skill: 'reading', scorePercentage: 88 },
  { userId, unitId: units[3]._id, activityType: 'lesson_start', skill: 'writing', scorePercentage: 60 },
  { userId, unitId: units[4]._id, activityType: 'unit_completion', skill: 'speaking', scorePercentage: 82 }
]);
```

---

## Activity vs. Progress — Different Purposes

| | Progress | Activity |
|---|---|---|
| **Purpose** | Current state of a unit | Historical audit log |
| **Records per unit** | 1 (upserted) | Many (one per interaction) |
| **Stores** | Status, latest score | Each session's score, time spent |
| **Used for** | Progress percentage, status badges | Activity feed, trend analysis |
| **Grows** | Bounded (1 per unit per learner) | Unbounded (every session adds a record) |

The `Progress` collection tells you **where a learner is**. The `Activity` collection tells you **how they got there**.

