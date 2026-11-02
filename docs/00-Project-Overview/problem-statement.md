# Problem Statement: Lingotran Learner Progress Dashboard

## 1. Introduction
Modern online language education platforms often struggle with high learner drop-off rates and poor module completion. A major factor contributing to this problem is the lack of transparent, motivating, and actionable feedback systems for individual learners.

## 2. Core Problem Analysis
Learners using self-paced language software encounter three major bottlenecks:

### 2.1 The "Where Was I?" Dilemma (Disorientation)
Language learners typically study in short, distributed intervals (e.g., 15 minutes during a commute or evening review). When returning to a platform after 24–48 hours, they often waste mental energy navigating menus trying to identify:
- Which chapter was active.
- Which specific unit is partially finished.
- What lesson should be started next.

### 2.2 The Single-Score Illusion (Skill Asymmetry)
Language fluency requires harmonious mastery of four distinct cognitive competencies:
1. **Listening (Receptive Audio):** Decoding spoken phonemes and natural cadences.
2. **Speaking (Productive Audio):** Pronunciation, fluency, and vocal generation.
3. **Reading (Receptive Text):** Vocabulary comprehension and syntactic parsing.
4. **Writing (Productive Text):** Spelling, conjugation, and grammar creation.

When platforms aggregate all activity into a single arbitrary "points" or "XP" score, learners can become fluent readers while remaining completely unable to speak or understand spoken dialogue.

### 2.3 The Feedback Void (Lack of Tangible Progress)
Language acquisition is a prolonged journey. Without clear milestone indicators—such as exact counts of completed vs. remaining units and recent activity history—learners feel an absence of tangible progression, leading to churn.

---

## 3. Product Solution
The **Lingotran Learner Progress Dashboard** solves these challenges by providing:
1. **Unified Dashboard View:** An immediate summary displaying the learner's active course, total units, completed units, and dynamic percentage completion.
2. **Unit Status Granularity:** A 3-state tracking model for every unit:
   - ⚪ `yet_to_start`
   - 🟡 `in_progress`
   - 🟢 `completed`
3. **Four-Pillar Skill Radar:** Visual progress bars for Listening, Speaking, Reading, and Writing, derived from weighted activity logs.
4. **Recent Activity Timeline:** A transparent chronological feed of completed exercises with timestamps and accuracy scores.
5. **Fast Filtering & Search:** Instant search and status filtering (`All`, `Completed`, `In Progress`, `Yet to Start`) so learners find what they need in seconds.

---

## 4. Key Metrics for Success
- **Immediate Clarity:** Under 3 seconds for a learner to know their next actionable lesson.
- **Accurate Analytics:** Dynamic server-side computation ensuring 100% accuracy of progress stats.
- **Clean Separation of Concerns:** REST architecture cleanly separating React presentation from Express business logic and MongoDB persistence.

