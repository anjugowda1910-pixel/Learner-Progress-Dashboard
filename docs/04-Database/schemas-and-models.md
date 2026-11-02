# Schemas & Models Specification

## 1. Introduction
The database schema for the **Lingotran Learner Progress Dashboard** models a complete language curriculum hierarchy along with individual learner progress, prompts, and practice activities.

---

## 2. Entity Relationship Overview

```
┌──────────────┐         ┌───────────────┐         ┌────────────┐
│    Course    │ 1 ─── * │    Chapter    │ 1 ─── * │    Unit    │
└──────────────┘         └───────────────┘         └────────────┘
                                                         │ 1
                                                         │
                                                         ▼ *
┌──────────────┐         ┌───────────────┐         ┌────────────┐
│     User     │ 1 ─── * │   Progress    │ * ─── 1 │   Prompt   │
└──────────────┘         └───────────────┘         └────────────┘
       │ 1
       │
       ▼ *
┌──────────────┐
│   Activity   │
└──────────────┘
```

---

## 3. The 7 Mongoose Models

### 3.1 User (`server/models/User.js`)
Stores learner and admin identities.
- `name`: String, required, trimmed, max 100 chars.
- `email`: String, required, unique, lowercase, regex-validated.
- `password`: String, required, min 6 chars, `select: false` (never queried by default).
- `targetLanguage`: String, default 'Spanish'.
- `currentCourseId`: ObjectId ref `'Course'`.
- `role`: Enum `['learner', 'instructor', 'admin']`, default `'learner'`.
- `timestamps`: `true` (`createdAt`, `updatedAt`).

### 3.2 Course (`server/models/Course.js`)
Top-level language course container.
- `title`: String, required, trimmed, max 120 chars.
- `description`: String, required.
- `targetLanguage`: String, required (e.g. 'Spanish').
- `level`: Enum `['A1', 'A2', 'B1', 'B2', 'C1', 'C2']`, default `'A1'`.
- `totalUnits`: Number, default 0.
- `thumbnailUrl`: String.
- `timestamps`: `true`.

### 3.3 Chapter (`server/models/Chapter.js`)
Thematic module within a course.
- `title`: String, required, trimmed, max 120 chars.
- `description`: String.
- `courseId`: ObjectId ref `'Course'`, required, indexed.
- `sequenceOrder`: Number, required, default 1.
- `timestamps`: `true`.
- **Compound Index:** `{ courseId: 1, sequenceOrder: 1 }`.

### 3.4 Unit (`server/models/Unit.js`)
Individual lesson within a chapter.
- `title`: String, required, trimmed, max 150 chars.
- `description`: String.
- `chapterId`: ObjectId ref `'Chapter'`, required, indexed.
- `courseId`: ObjectId ref `'Course'`, required, indexed.
- `sequenceOrder`: Number, required, default 1.
- `focusSkill`: Enum `['listening', 'speaking', 'reading', 'writing']`, required.
- `durationMinutes`: Number, default 15, min 1.
- `timestamps`: `true`.
- **Compound Index:** `{ chapterId: 1, sequenceOrder: 1 }`.

### 3.5 Prompt (`server/models/Prompt.js`)
Interactive exercises within a unit.
- `unitId`: ObjectId ref `'Unit'`, required, indexed.
- `type`: Enum `['audio_repeat', 'multiple_choice', 'text_translation', 'fill_in_the_blank']`, required.
- `question`: String, required.
- `expectedAnswer`: String, required.
- `options`: Array of strings (for multiple choice).
- `skill`: Enum `['listening', 'speaking', 'reading', 'writing']`, required.
- `points`: Number, default 10.
- `timestamps`: `true`.

### 3.6 Progress (`server/models/Progress.js`)
Learner progress tracked per unit.
- `userId`: ObjectId ref `'User'`, required, indexed.
- `unitId`: ObjectId ref `'Unit'`, required, indexed.
- `courseId`: ObjectId ref `'Course'`, required, indexed.
- `status`: Enum `['yet_to_start', 'in_progress', 'completed']`, default `'yet_to_start'`.
- `scorePercentage`: Number, default 0, min 0, max 100.
- `completedAt`: Date, default `null`.
- `timestamps`: `true`.
- **Compound Unique Index:** `{ userId: 1, unitId: 1 }` (guarantees exactly one record per unit per user).
- **Compound Query Index:** `{ userId: 1, courseId: 1, status: 1 }`.

### 3.7 Activity (`server/models/Activity.js`)
Event log of practice attempts.
- `userId`: ObjectId ref `'User'`, required, indexed.
- `unitId`: ObjectId ref `'Unit'`, required, indexed.
- `courseId`: ObjectId ref `'Course'`, required, indexed.
- `activityType`: Enum `['unit_completed', 'prompt_practiced', 'quiz_taken']`, default `'unit_completed'`.
- `skill`: Enum `['listening', 'speaking', 'reading', 'writing']`, required.
- `scorePercentage`: Number, required, min 0, max 100.
- `timeSpentSeconds`: Number, default 300, min 0.
- `timestamp`: Date, default `Date.now`, indexed.
- `timestamps`: `true`.
- **Compound Timeline Index:** `{ userId: 1, timestamp: -1 }`.

---

## 4. Verification Check Script
Run in terminal to verify model collections:
```bash
cd server
npm run seed
```
Output:
```text
✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!
- Course: "Spanish A1: Beginner Essentials" (12 units)
- Chapters: 3 generated
- Units: 12 generated
- Demo Learner: Alex Rivera (alex@lingotran.com)
- Progress: 7 Completed, 3 In-Progress, 2 Yet-to-Start (58% Overall)
- Activities: 5 timeline events
```

