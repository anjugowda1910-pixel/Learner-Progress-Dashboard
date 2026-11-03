# Learner Dashboard Feature

## What the Dashboard Shows

The learner dashboard is the first page a learner sees after logging in. It provides a comprehensive view of their learning progress at a glance:

1. **Overall Progress Card** — Headline percentage with animated progress bar
2. **Stats Grid** — 4 metric cards (completed, in-progress, not started, study time)
3. **Skill Progress Card** — Speaking, Listening, Reading, Writing proficiency bars
4. **Recent Activity Feed** — Last 10 learning sessions with timestamps and scores

---

## Data Flow: Dashboard Load

```
DashboardPage mounts
       ↓
fetchDashboardData() fires (parallel requests)
       ├── GET /api/progress/summary?courseId=...  → overall%, skills, counts
       ├── GET /api/courses/:id                    → chapter+unit hierarchy
       └── GET /api/progress/me                   → progress map {unitId: status}
       ↓
State updated:
  summary → OverallProgressCard, StatsGrid, SkillProgressCard
  course  → ChapterAccordion list
  progress → progressMap for UnitCard status badges
       ↓
useEffect dependency: [progressUpdated counter]
→ Re-fetches when learner completes a unit
```

---

## OverallProgressCard

```jsx
const OverallProgressCard = ({ percentage, completedUnits, totalUnits }) => (
  <div className="card gradient-hero">
    <h1>{percentage}%</h1>
    <p>Overall Progress</p>
    <ProgressBar value={percentage} />
    <p>{completedUnits} of {totalUnits} units completed</p>
  </div>
);
```

**Design decisions:**
- Gradient background to make it visually prominent (hero card)
- Large percentage number for instant at-a-glance reading
- Animated progress bar (CSS transition) for smooth updates

---

## StatsGrid

Four metric cards displayed in a 2×2 or 4-column grid:

| Card | Value Source |
|---|---|
| ✅ Completed Units | `summary.unitStatusCounts.completed` |
| 🔄 In Progress | `summary.unitStatusCounts.in_progress` |
| ⏳ Yet to Start | `summary.unitStatusCounts.yet_to_start` |
| ⏱ Study Time | Calculated from `Activity.timeSpentSeconds` |

---

## SkillProgressCard

Displays proficiency for all 4 language skills:

```jsx
const SkillProgressCard = ({ skillProficiency }) => {
  const skills = [
    { key: 'speaking', label: 'Speaking', icon: '🗣️' },
    { key: 'listening', label: 'Listening', icon: '👂' },
    { key: 'reading', label: 'Reading', icon: '📖' },
    { key: 'writing', label: 'Writing', icon: '✍️' }
  ];

  return (
    <div className="card">
      {skills.map(skill => (
        <div key={skill.key}>
          <span>{skill.icon} {skill.label}</span>
          <ProgressBar value={skillProficiency[skill.key] || 0} />
          <span>{skillProficiency[skill.key] || 0}%</span>
        </div>
      ))}
    </div>
  );
};
```

**Skill proficiency formula:** Average `scorePercentage` across all completed units of each `focusSkill` type.

---

## RecentActivityFeed

Displays the 10 most recent learning sessions:

```jsx
const RecentActivityFeed = ({ activities }) => (
  <div className="card">
    {activities.map(activity => (
      <div key={activity._id} className="activity-item">
        <SkillBadge skill={activity.skill} />
        <span>{activity.unitId?.title || 'Unknown unit'}</span>
        <span>{activity.scorePercentage}%</span>
        <span>{formatRelativeTime(activity.timestamp)}</span>
      </div>
    ))}
  </div>
);
```

**Relative time formatting:**
```js
const formatRelativeTime = (timestamp) => {
  const diff = Date.now() - new Date(timestamp);
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};
```

---

## Dynamic Progress Updates

When a learner completes a unit in `UnitModal`:

```jsx
// DashboardPage.jsx
const [progressUpdated, setProgressUpdated] = useState(0);

const handleProgressUpdated = () => {
  setProgressUpdated(prev => prev + 1);  // triggers useEffect
};

useEffect(() => {
  fetchDashboardData();  // refetches all 3 API calls
}, [progressUpdated]);

// Passed to UnitModal:
<UnitModal
  onProgressUpdated={handleProgressUpdated}
  ...
/>
```

This pattern is called a **counter trigger** — incrementing a counter forces the `useEffect` to re-run without needing to know what specifically changed.

