# Dynamic Progress Calculation & Analytics Engine

## 1. Introduction
The **Progress Calculation Engine** is the core analytical component of the Lingotran Learner Progress Dashboard. It dynamically calculates course completion percentages, unit state distributions, and skill proficiencies from live database records without relying on pre-computed or stale values.

---

## 2. Mathematical Foundation: Overall Course Progress

The overall completion percentage is determined strictly by the ratio of completed units to the total units in the course:

$$\text{Overall Progress Percentage} = \min\left(100, \max\left(0, \text{round}\left(\frac{\text{Completed Units}}{\text{Total Course Units}} \times 100\right)\right)\right)$$

### Example Calculation:
- Total Units in Course: **12**
- Units with status `completed`: **7**
- Units with status `in_progress`: **3**
- Units with status `yet_to_start`: **2**

$$\text{Overall Progress} = \text{round}\left(\frac{7}{12} \times 100\right) = \text{round}(58.333\%) = 58\%$$

---

## 3. Learning States: The 3-State Model

Every unit in a curriculum belongs to one of three deterministic states:

```
[Yet to Start] ──(Learner starts unit)──► [In Progress] ──(Learner finishes prompts)──► [Completed]
    ⚪                                         🟡                                             🟢
```

1. **`yet_to_start` (⚪):** The learner has not interacted with the unit yet. Either represented explicitly by a `Progress` document with status `'yet_to_start'` or implicitly by the absence of a progress record for that unit.
2. **`in_progress` (🟡):** The learner has opened or started practicing the unit's prompts but has not completed all requirements.
3. **`completed` (🟢):** The learner has successfully finished all prompts within the unit. The completion timestamp (`completedAt`) is recorded.

---

## 4. Multi-Dimensional Skill Calculations

Language competence requires balanced mastery across four distinct pillars:

| Skill | Measurement Source | Calculation Weight |
| :--- | :--- | :--- |
| **Listening** | Audio repeat prompts + Listening unit completion scores | 50% Practice Activities + 50% Completed Units |
| **Speaking** | Voice recognition prompts + Speaking unit completion scores | 50% Practice Activities + 50% Completed Units |
| **Reading** | Comprehension & multiple choice prompts | 50% Practice Activities + 50% Completed Units |
| **Writing** | Text translation & fill-in-the-blank prompts | 50% Practice Activities + 50% Completed Units |

---

## 5. Implementation Code
From `server/services/progressService.js`:
```javascript
const calculateOverallProgress = (completedUnits, totalUnits) => {
  if (!totalUnits || totalUnits === 0) return 0;
  const percentage = (completedUnits / totalUnits) * 100;
  return Math.min(100, Math.max(0, Math.round(percentage)));
};
```

---

## 6. Execution & Data Flow
1. Learner requests dashboard $\rightarrow$ `GET /api/progress/summary`.
2. `progressService.getLearnerDashboardSummary(userId)`:
   - Queries `Unit.countDocuments({ courseId })` $\rightarrow$ Total: 12.
   - Queries `Progress.find({ userId, courseId })` $\rightarrow$ Evaluates states.
   - Calculates `overallProgress = calculateOverallProgress(7, 12)` $\rightarrow$ 58%.
   - Queries `Activity` and aggregates skill percentages.
3. Returns aggregated payload in single, unified JSON payload.

---

## 7. Key Takeaways
- Progress is never hardcoded.
- In-progress units do not artificially inflate the completion percentage; they are reported as distinct metrics.
- Skill proficiencies are derived from actual practice exercises.

