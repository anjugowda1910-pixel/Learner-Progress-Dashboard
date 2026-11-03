# Components and Props

## What is a Component?

A React **component** is a JavaScript function that returns JSX (HTML-like syntax). Components are the building blocks of the UI — each component is responsible for one piece of the interface.

```jsx
// The simplest component
const Greeting = () => {
  return <h1>Hello, Anju!</h1>;
};
```

**Real-world analogy:** Think of components like LEGO bricks. Each brick (component) has a specific shape and purpose. You combine them to build something larger. A `Navbar` brick + `ProgressCard` brick + `ActivityFeed` brick = the Dashboard page.

---

## Our Component Tree

```
App.jsx
├── Navbar.jsx
└── DashboardPage.jsx
    ├── OverallProgressCard.jsx
    │   └── ProgressBar.jsx
    ├── StatsGrid.jsx
    ├── SkillProgressCard.jsx
    │   └── ProgressBar.jsx (reused)
    ├── RecentActivityFeed.jsx
    │   └── Badge.jsx (StatusBadge, SkillBadge)
    ├── SearchAndFilter.jsx
    └── ChapterAccordion.jsx
        └── UnitCard.jsx
            ├── Badge.jsx
            └── UnitModal.jsx (when open)
```

---

## Props — Passing Data to Components

**Props (properties)** are how parent components pass data to child components. Props flow **downward only** (parent → child).

```jsx
// Parent (DashboardPage.jsx) passes data as props:
<OverallProgressCard
  percentage={58}
  completedUnits={7}
  totalUnits={12}
/>

// Child (OverallProgressCard.jsx) receives and uses props:
const OverallProgressCard = ({ percentage, completedUnits, totalUnits }) => {
  return (
    <div className="card">
      <h2>{percentage}% Complete</h2>
      <p>{completedUnits} of {totalUnits} units done</p>
      <ProgressBar value={percentage} />
    </div>
  );
};
```

### Props Rules
1. Props are **read-only** — a child must never modify its own props
2. Any JavaScript value can be a prop: string, number, array, object, function, boolean
3. Functions as props are called **callbacks** — used to pass events up from child to parent

---

## Callback Props — Child to Parent Communication

Since data flows down (parent → child), events must flow up (child → parent) via callback props:

```jsx
// Parent passes a function as a prop
<UnitModal
  unit={selectedUnit}
  onProgressUpdated={handleProgressUpdate}   // callback
  onClose={() => setSelectedUnit(null)}
/>

// Child calls the function to notify the parent
const UnitModal = ({ unit, onProgressUpdated, onClose }) => {
  const handleSubmit = async () => {
    await progressService.updateProgress(unit._id, { status: 'completed', score: 90 });
    onProgressUpdated();  // ← tells parent to refresh dashboard
    onClose();
  };
  // ...
};
```

**Flow:**
1. Learner submits a unit in `UnitModal`
2. `UnitModal` calls `onProgressUpdated()` (the callback)
3. `DashboardPage` re-fetches all dashboard data
4. New percentage (67%) appears in `OverallProgressCard`

---

## Common, Layout, and Feature Components

We organize components into three folders:

### `components/common/` — Reusable anywhere
```jsx
// ProgressBar.jsx — used in OverallProgressCard and SkillProgressCard
const ProgressBar = ({ value, color = 'var(--primary)' }) => (
  <div className="progress-track">
    <div
      className="progress-fill"
      style={{ width: `${value}%`, backgroundColor: color, transition: 'width 0.6s ease' }}
    />
  </div>
);

// Badge.jsx — StatusBadge and SkillBadge
const StatusBadge = ({ status }) => {
  const config = {
    completed: { label: 'Completed', color: 'var(--success)' },
    in_progress: { label: 'In Progress', color: 'var(--warning)' },
    yet_to_start: { label: 'Not Started', color: 'var(--muted)' }
  };
  return <span style={{ color: config[status].color }}>{config[status].label}</span>;
};
```

### `components/layout/` — Structure components
```jsx
// Navbar.jsx — appears on every page
const Navbar = ({ activeTab, onTabChange, user, onLogout }) => { ... };
```

### `components/dashboard/` and `components/course/` — Feature-specific
```jsx
// Only used on the dashboard
const SkillProgressCard = ({ skillProficiency }) => { ... };

// Only used in curriculum view
const ChapterAccordion = ({ chapter, units, progressMap }) => { ... };
```

---

## The `key` Prop — Rendering Lists

When rendering arrays in React, every item needs a unique `key` prop:

```jsx
// ✅ Correct
{chapters.map(chapter => (
  <ChapterAccordion
    key={chapter._id}    // MongoDB _id is perfect as a key
    chapter={chapter}
  />
))}

// ❌ Wrong — using array index as key causes bugs during reordering
{chapters.map((chapter, index) => (
  <ChapterAccordion key={index} chapter={chapter} />
))}
```

React uses `key` to efficiently update the DOM — it knows which list item changed, added, or removed without re-rendering everything.

---

## JSX Rules

```jsx
// 1. Components start with uppercase (lowercase = HTML element)
const ProgressBar = () => { ... };    // ✅ Component
const progressbar = () => { ... };   // ❌ React treats as HTML element

// 2. Must return one root element (or Fragment)
return (
  <div>
    <h1>Title</h1>
    <p>Content</p>
  </div>
);

// 3. Use className (not class) for CSS
<div className="card">...</div>

// 4. JavaScript expressions in curly braces
<p>{user.name}</p>
<p>{isComplete ? '✅ Done' : '⏳ In Progress'}</p>

// 5. Self-closing tags require /
<ProgressBar value={58} />
<img src="..." />
```

---

## Props vs. State — When to Use Which

| | Props | State |
|---|---|---|
| **Set by** | Parent component | The component itself |
| **Mutable?** | No (read-only in child) | Yes (via `useState`) |
| **Triggers re-render?** | Yes (when parent changes) | Yes (when updated with setter) |
| **Used for** | Passing data down | Dynamic data within a component |

Example:
```jsx
// `percentage` is a prop (passed from parent, read-only here)
// `isExpanded` is state (owned by ChapterAccordion itself)
const ChapterAccordion = ({ chapter, percentage }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  // ...
};
```

