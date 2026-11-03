# Services and Business Logic

## Why a Service Layer?

Controllers should be thin — they read input, call something, return output. The **real work** (calculations, complex queries, data transformations) belongs in a **service**.

```
Controller (thin) → Service (smart) → Model (data access)
```

Without a service layer:
- Controllers become 200-line functions
- Business logic is duplicated across multiple controllers
- Unit testing requires mocking HTTP objects

With a service layer:
- Business logic lives in one place
- Can be called from controllers, test scripts, or CLI seed scripts
- Pure functions → easy to test

---

## Our Progress Service

`server/services/progressService.js` contains the three most critical calculations in the application.

### 1. `calculateOverallProgress(userId, courseId)`

Fetches all Progress records for a learner on a course and computes the percentage:

```js
const calculateOverallProgress = async (userId, courseId) => {
  const course = await Course.findById(courseId);
  const totalUnits = course.totalUnits;

  const completedCount = await Progress.countDocuments({
    userId,
    courseId,
    status: 'completed'
  });

  const percentage = Math.min(100, Math.max(0,
    Math.round((completedCount / totalUnits) * 100)
  ));

  return { completedCount, totalUnits, percentage };
};
```

**Formula:** `percentage = round((completedUnits / totalUnits) × 100)`

`Math.min(100, Math.max(0, ...))` clamps the result between 0 and 100 to guard against edge cases (e.g., totalUnits = 0).

---

### 2. `calculateSkillProficiency(userId, courseId)`

Groups completed progress records by skill and calculates average score per skill:

```js
const calculateSkillProficiency = async (userId, courseId) => {
  const completedProgress = await Progress.find({
    userId,
    courseId,
    status: 'completed'
  }).populate('unitId', 'focusSkill');

  const skillMap = { speaking: [], listening: [], reading: [], writing: [] };

  completedProgress.forEach(p => {
    const skill = p.unitId?.focusSkill;
    if (skill && skillMap[skill]) {
      skillMap[skill].push(p.scorePercentage || 0);
    }
  });

  const result = {};
  for (const [skill, scores] of Object.entries(skillMap)) {
    result[skill] = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
  }
  return result;
};
```

**Real-world analogy:** Like a school report card — you don't just get one grade; you get separate grades for each subject (skill).

---

### 3. `getLearnerDashboardSummary(userId, courseId)`

Combines overall progress + skill proficiency + counts into a single dashboard object:

```js
const getLearnerDashboardSummary = async (userId, courseId) => {
  const overall = await calculateOverallProgress(userId, courseId);
  const skillProficiency = await calculateSkillProficiency(userId, courseId);

  const inProgressCount = await Progress.countDocuments({ userId, courseId, status: 'in_progress' });
  const yetToStartCount = overall.totalUnits - overall.completedCount - inProgressCount;

  return {
    overall,
    skillProficiency,
    unitStatusCounts: {
      completed: overall.completedCount,
      in_progress: inProgressCount,
      yet_to_start: Math.max(0, yetToStartCount)
    }
  };
};
```

---

## Why Not Put This in the Controller?

If `progressController.getDashboardSummary` contained all this logic:
- The function would be 80+ lines
- You couldn't test the calculation without making HTTP requests
- If another controller (e.g., a future admin panel) needed the same calculation, you'd duplicate it

With the service layer:
```js
// Controller stays clean:
const getDashboardSummary = async (req, res) => {
  try {
    const summary = await getLearnerDashboardSummary(
      req.user._id,
      req.query.courseId
    );
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
```

---

## Service vs. Controller vs. Model — Summary

| Layer | Responsibility | Example |
|---|---|---|
| **Route** | Maps URL + method to controller | `GET /api/progress/summary → getDashboardSummary` |
| **Controller** | Reads req, calls service, sends res | Extracts `userId` from `req.user` |
| **Service** | Business logic and calculations | `calculateOverallProgress()` |
| **Model** | Database schema + queries | `Progress.countDocuments({ status: 'completed' })` |

---

## Separation of Concerns

This pattern is known as **Separation of Concerns (SoC)** — each layer has one job and does it well. When requirements change:

- Progress formula changes → only `progressService.js` changes
- API response format changes → only controller changes
- Database schema changes → only model changes

This is the foundation of maintainable, scalable backend architecture.

