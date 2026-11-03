# Skill Progress Feature

## The Four Language Skills

Lingotran tracks learner proficiency across 4 language skills:

| Skill | Focus | Unit Examples |
|---|---|---|
| 🗣️ **Speaking** | Pronunciation, oral vocabulary | "Hello & Goodbye", "Food Vocabulary" |
| 👂 **Listening** | Audio comprehension | "Numbers 1-10", "Restaurant Phrases" |
| 📖 **Reading** | Text comprehension | "Days of the Week", "Menu Reading" |
| ✍️ **Writing** | Written expression | "Greetings Writing", "Travel Writing" |

Each unit in our curriculum has a `focusSkill` field that assigns it to exactly one of these four categories.

---

## How Skill Proficiency is Calculated

`server/services/progressService.js` → `calculateSkillProficiency(userId, courseId)`

**Algorithm:**
1. Fetch all completed Progress records for the learner on this course (with `populate('unitId', 'focusSkill')`)
2. Group score percentages by skill
3. Calculate the average score per skill

```js
const completedProgress = await Progress.find({
  userId, courseId, status: 'completed'
}).populate('unitId', 'focusSkill');

const skillScores = { speaking: [], listening: [], reading: [], writing: [] };

completedProgress.forEach(p => {
  const skill = p.unitId?.focusSkill;
  if (skill && skillScores[skill]) {
    skillScores[skill].push(p.scorePercentage || 0);
  }
});

const proficiency = {};
for (const [skill, scores] of Object.entries(skillScores)) {
  proficiency[skill] = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;
}
```

**Example:**
- Speaking units completed: 2 (scores: 90, 82) → **86%**
- Listening units completed: 2 (scores: 75, 78) → **77%**
- Reading units completed: 2 (scores: 88, 92) → **90%**
- Writing units completed: 1 (score: 70) → **70%**

---

## Seed Data Skill Distribution

Our 12 units are distributed evenly — 3 per skill (before completion):

| Chapter | Speaking | Listening | Reading | Writing |
|---|---|---|---|---|
| Greetings | Unit 1 | Unit 2 | Unit 3 | Unit 4 |
| Food | Unit 5 | Unit 6 | Unit 7 | Unit 8 |
| Travel | Unit 9 | Unit 10 | Unit 11 | Unit 12 |

Demo learner Alex has completed units across all 4 skills, so all 4 bars show non-zero proficiency.

---

## SkillProgressCard Component

```jsx
const SkillProgressCard = ({ skillProficiency }) => {
  const skills = [
    { key: 'speaking',  label: 'Speaking',  icon: '🗣️',  color: 'var(--primary)' },
    { key: 'listening', label: 'Listening', icon: '👂',  color: 'var(--info)' },
    { key: 'reading',   label: 'Reading',   icon: '📖',  color: 'var(--success)' },
    { key: 'writing',   label: 'Writing',   icon: '✍️',  color: 'var(--warning)' }
  ];

  return (
    <div className="card">
      <h3>Skill Proficiency</h3>
      {skills.map(skill => {
        const value = skillProficiency?.[skill.key] || 0;
        return (
          <div key={skill.key} className="skill-row">
            <span>{skill.icon} {skill.label}</span>
            <ProgressBar value={value} color={skill.color} />
            <span>{value}%</span>
          </div>
        );
      })}
    </div>
  );
};
```

---

## SkillBadge Component

A compact colored badge showing which skill a unit targets:

```jsx
const SkillBadge = ({ skill }) => {
  const config = {
    speaking:  { label: 'Speaking',  icon: '🗣️', color: '#3b82f6' },
    listening: { label: 'Listening', icon: '👂', color: '#8b5cf6' },
    reading:   { label: 'Reading',   icon: '📖', color: '#10b981' },
    writing:   { label: 'Writing',   icon: '✍️', color: '#f59e0b' }
  };

  const { label, icon, color } = config[skill] || {};
  return (
    <span className="skill-badge" style={{ backgroundColor: `${color}20`, color }}>
      {icon} {label}
    </span>
  );
};
```

Used in `UnitCard` and `RecentActivityFeed` to instantly convey which skill a unit targets.

---

## API Response: Skill Proficiency

```json
GET /api/progress/summary?courseId=...

{
  "success": true,
  "data": {
    "overall": { "completedCount": 7, "totalUnits": 12, "percentage": 58 },
    "skillProficiency": {
      "speaking": 82,
      "listening": 75,
      "reading": 88,
      "writing": 70
    },
    "unitStatusCounts": { "completed": 7, "in_progress": 3, "yet_to_start": 2 }
  }
}
```

---

## Zero Proficiency Handling

If a learner hasn't completed any units in a skill, proficiency returns `0`:
```js
proficiency['writing'] = scores.length ? avg(scores) : 0;
```

The ProgressBar gracefully renders a 0% bar (empty track) rather than crashing.

---

## Future Improvements

For Project 2 (Cohort Analytics):
- Compare learner's skill proficiency vs. class average
- Identify weakest skill → recommend next unit in that skill
- Track skill improvement over time (trend line per skill)

