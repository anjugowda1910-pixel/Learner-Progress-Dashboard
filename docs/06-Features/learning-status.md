# Learning Status — How We Track Progress

## The Three Status Values

Each unit in a course has one of three statuses for a given learner:

| Status | Database State | Meaning |
|---|---|---|
| `yet_to_start` | No Progress record exists | Learner hasn't opened this unit |
| `in_progress` | Progress record with `status: 'in_progress'` | Learner started but hasn't completed |
| `completed` | Progress record with `status: 'completed'` | Learner submitted and received a score |

---

## Implicit vs. Explicit Status

A key design decision: **`yet_to_start` is implicit**.

We do NOT create a Progress record when a unit has `yet_to_start` status. A unit is `yet_to_start` if there is simply **no Progress document** for that `{userId, unitId}` combination.

**Why?**
- Creating "yet_to_start" records for all 12 units on enrollment would add 12 unnecessary writes
- If Lingotran adds 50 more units to a course, we'd need to create 50 records for every existing learner
- Implicit `yet_to_start` means zero write overhead for unstarted units

**Trade-off:** The `yet_to_start` count must be calculated:
```js
const yetToStartCount = course.totalUnits - completedCount - inProgressCount;
```

---

## Status Transitions

```
yet_to_start → in_progress → completed
     ↑                             |
     └─────── (review) ────────────┘ (can mark complete from in_progress)
```

Valid transitions:
- `yet_to_start` → `in_progress` (click "Save As In Progress")
- `yet_to_start` → `completed` (click "Submit & Mark Complete" directly)
- `in_progress` → `completed` (click "Submit & Mark Complete")
- `completed` → `in_progress` (allowed — learner can re-practice)

**All transitions handled by one endpoint:**
```
PUT /api/progress/:unitId
Body: { "status": "completed", "scorePercentage": 85 }
```

`findOneAndUpdate` with `{ upsert: true }` handles both first-time creation and subsequent updates.

---

## Progress Record Lifecycle

### First time a learner opens a unit:
```
Click "Start" → UnitModal opens
Practice prompts → Click "Save As In Progress"
→ POST creates Progress: { userId, unitId, courseId, status: 'in_progress', scorePercentage: 60 }
→ Activity logged: { activityType: 'lesson_start' }
```

### Learner returns to complete:
```
Click "Continue" → UnitModal opens
All prompts answered → Click "Submit & Mark Complete"
→ PUT updates Progress: { status: 'completed', scorePercentage: 90, completedAt: now }
→ Activity logged: { activityType: 'unit_completion' }
→ Dashboard recalculates: 58% → 67%
```

---

## How Status Affects the UI

### UnitCard
```jsx
const statusStyles = {
  completed:    { border: '2px solid var(--success)', icon: '✅' },
  in_progress:  { border: '2px solid var(--warning)', icon: '🔄' },
  yet_to_start: { border: '1px solid var(--border)',  icon: '⏳' }
};
```

### Overall Progress
Only `completed` units count toward the progress percentage:
```js
percentage = Math.round((completedUnits / totalUnits) * 100)
```

`in_progress` units do NOT contribute to the percentage — only fully submitted units count.

### Skill Proficiency
Only `completed` units with their `scorePercentage` contribute to skill bars:
```js
// Average of scorePercentage for completed units, grouped by focusSkill
speaking: avg([90, 85, 80]) = 85%
listening: avg([75, 78]) = 77%
```

---

## Activity Log

Every status change creates an `Activity` document (audit trail):

```json
{
  "userId": ObjectId,
  "unitId": ObjectId,
  "activityType": "unit_completion",
  "skill": "speaking",
  "scorePercentage": 85,
  "timeSpentSeconds": 420,
  "timestamp": "2026-11-03T10:30:00Z"
}
```

This powers the **Recent Activity Feed** on the dashboard, showing learners a chronological history of their learning sessions.

---

## Status in the SearchAndFilter Component

The search/filter bar allows filtering units by status:

```jsx
// Filter pills
['all', 'completed', 'in_progress', 'yet_to_start'].map(status => (
  <button
    key={status}
    className={activeFilter === status ? 'active' : ''}
    onClick={() => setActiveFilter(status)}
  >
    {statusLabels[status]} ({counts[status]})
  </button>
))
```

Filtering logic:
```js
const filteredUnits = units.filter(unit => {
  const unitStatus = progressMap[unit._id]?.status || 'yet_to_start';
  const matchesStatus = activeFilter === 'all' || unitStatus === activeFilter;
  const matchesSearch = unit.title.toLowerCase().includes(searchTerm.toLowerCase());
  return matchesStatus && matchesSearch;
});
```

