# Chapter and Unit Navigation

## Curriculum Hierarchy

```
Course: "Spanish A1: Beginner Essentials"
├── Chapter 1: Greetings & Introductions
│   ├── Unit 1: Hello & Goodbye         [speaking]   15 min
│   ├── Unit 2: Numbers 1-10            [listening]  20 min
│   ├── Unit 3: Days of the Week        [reading]    20 min
│   └── Unit 4: Greetings Writing       [writing]    25 min
├── Chapter 2: Food & Dining
│   ├── Unit 5: Food Vocabulary         [speaking]   20 min
│   ├── Unit 6: Restaurant Phrases      [listening]  25 min
│   ├── Unit 7: Menu Reading            [reading]    30 min
│   └── Unit 8: Food Writing            [writing]    25 min
└── Chapter 3: Travel & Directions
    ├── Unit 9:  Direction Vocabulary   [speaking]   20 min
    ├── Unit 10: Listening Directions   [listening]  30 min
    ├── Unit 11: Map Reading            [reading]    25 min
    └── Unit 12: Travel Writing         [writing]    30 min
```

---

## ChapterAccordion Component

The curriculum is presented as **collapsible accordions** — one per chapter. Each accordion:
- Shows chapter title, unit count, and completion count
- Expands/collapses on click
- Lists all `UnitCard` components for that chapter

```jsx
const ChapterAccordion = ({ chapter, units, progressMap, onUnitClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const completedCount = units.filter(
    u => progressMap[u._id]?.status === 'completed'
  ).length;

  return (
    <div className="chapter-accordion">
      <button onClick={() => setIsExpanded(!isExpanded)}>
        <span>{chapter.title}</span>
        <span>{completedCount}/{units.length} units</span>
        <span>{isExpanded ? '▲' : '▼'}</span>
      </button>

      {isExpanded && (
        <div className="units-list">
          {units.map(unit => (
            <UnitCard
              key={unit._id}
              unit={unit}
              progress={progressMap[unit._id]}
              onUnitClick={onUnitClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};
```

**State:** `isExpanded` is local state — each chapter independently tracks whether it's open or closed. This is correct because expansion state is UI-only, not data that needs to be shared.

---

## Progress Map — Efficient Status Lookup

When rendering 12 unit cards, we don't want to search through the progress array 12 times. Instead, `DashboardPage` builds a **hash map** (plain object) from the progress array:

```js
// progressMap: { unitId → progress object }
const progressMap = {};
progressData.forEach(p => {
  progressMap[p.unitId] = p;
});

// Now status lookup is O(1) instead of O(n)
const status = progressMap[unit._id]?.status || 'yet_to_start';
```

If `progressMap[unit._id]` is `undefined`, the unit has no progress record → status is `yet_to_start`.

---

## UnitCard Component

Each unit is represented as a card showing:
- Unit title
- Duration (minutes)
- Focus skill badge (Speaking/Listening/Reading/Writing)
- Status badge (Completed/In Progress/Not Started)
- Action button ("Start" / "Continue" / "Review")

```jsx
const UnitCard = ({ unit, progress, onUnitClick }) => {
  const status = progress?.status || 'yet_to_start';

  const actionLabel = {
    yet_to_start: 'Start',
    in_progress: 'Continue',
    completed: 'Review'
  }[status];

  return (
    <div className={`unit-card unit-card--${status}`}>
      <div>
        <h4>{unit.title}</h4>
        <span>⏱ {unit.durationMinutes} min</span>
      </div>
      <div>
        <SkillBadge skill={unit.focusSkill} />
        <StatusBadge status={status} />
      </div>
      <button onClick={() => onUnitClick(unit)}>
        {actionLabel}
      </button>
    </div>
  );
};
```

---

## UnitModal — Interactive Practice

When a learner clicks a unit, `UnitModal` opens with:

1. **Multiple Choice** prompts — 4 options, click to select, instant feedback
2. **Text Translation** prompts — type your answer, compare with expected answer
3. **Audio Repeat** prompts — uses browser Web Speech API (`SpeechSynthesisUtterance`) to speak the phrase

**Score calculation:**
```js
const score = Math.round((correctAnswers / totalPrompts) * 100);
```

**Submit flow:**
- "Save As In Progress" → `PUT /api/progress/:unitId` with `{ status: 'in_progress', scorePercentage: score }`
- "Submit & Mark Complete" → `PUT /api/progress/:unitId` with `{ status: 'completed', scorePercentage: score }`

Both trigger `onProgressUpdated()` which refreshes the dashboard.

---

## API: Course Hierarchy Endpoint

`GET /api/courses/:id` returns the full nested structure in one call:

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Spanish A1: Beginner Essentials",
    "chapters": [
      {
        "_id": "...",
        "title": "Greetings & Introductions",
        "units": [
          { "_id": "...", "title": "Hello & Goodbye", "focusSkill": "speaking" },
          ...
        ]
      },
      ...
    ]
  }
}
```

The controller builds this by:
1. `Course.findById(id)` — get course
2. `Chapter.find({ courseId: id }).sort({ sequenceOrder: 1 })` — get ordered chapters
3. For each chapter: `Unit.find({ chapterId: chapter._id }).sort({ sequenceOrder: 1 })` — get ordered units
4. Assemble into nested structure and return

