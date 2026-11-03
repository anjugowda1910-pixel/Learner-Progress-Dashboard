# Branching and Commits

## Our Git History

```
c7b5f04 docs: add comprehensive technical documentation for all 15 project topics
f16e935 feat: create core client application components, views, documentation, and tests
7884853 test: implement automated test suite, debugging analysis, and interview preparation
c187e20 feat: build learner dashboard with curriculum navigation, skill charts, and full-stack integration
31e987c feat: implement authentication, curriculum APIs, and dynamic progress analytics
6f270b3 feat: create database models and seed script for Spanish A1 curriculum
6de07b4 feat: initialise React and Express with health-check and MongoDB connection
```

7 commits, each representing a meaningful milestone in the project.

---

## The Feature Branch

We work on a dedicated feature branch:

```bash
git checkout -b feature/learner-progress-dashboard
```

Branch name convention: `feature/<description-with-hyphens>`

**Current branch structure:**
```
master (main line — production-ready code)
└── feature/learner-progress-dashboard (your work)
```

When the internship project is reviewed and approved, the feature branch is merged into `master` via a Pull Request.

---

## How Each Commit Was Created

### Phase 2 — Environment Setup
```bash
git add .
git commit -m "feat: initialise React and Express with health-check and MongoDB connection"
```
This committed: `.gitignore`, `server/` scaffold, `client/` scaffold, config files.

### Phase 3 — Database Models
```bash
git add server/models/ server/seeds/
git commit -m "feat: create database models and seed script for Spanish A1 curriculum"
```
This committed: 7 Mongoose model files + seed script.

### Phases 4–6 — Backend APIs
```bash
git add server/controllers/ server/routes/ server/middleware/ server/services/ server/utils/ docs/
git commit -m "feat: implement authentication, curriculum APIs, and dynamic progress analytics"
```

---

## What Makes a Good Commit?

**Atomic commits** — Each commit does one logical thing:
- ✅ "Add progress calculation service"
- ✅ "Add JWT middleware for protected routes"
- ❌ "Add progress service, fix bug in login, update readme, refactor navbar" ← too many things

**Complete state** — The codebase should work correctly at every commit. Never commit broken code to `master`.

**Meaningful messages** — Following Conventional Commits:
```
feat:     New user-facing feature
fix:      Bug fix
docs:     Documentation only change
test:     Adding tests
refactor: Code improvement, no behavior change
chore:    Build tools, CI, package updates
```

---

## Reading Commit History

```bash
# Oneline view (best for overview)
git log --oneline

# Detailed view with stats
git log --stat

# Show what changed in a specific commit
git show c7b5f04

# Show changes to a specific file over time
git log --follow -p server/services/progressService.js
```

---

## Comparing Branches

```bash
# See what's in feature branch that's not in master
git log master..feature/learner-progress-dashboard --oneline

# See files changed between branches
git diff master..feature/learner-progress-dashboard --stat
```

---

## Merging the Feature Branch

When mentor approves the code via Pull Request:

```bash
# Switch to master
git checkout master

# Merge the feature branch
git merge feature/learner-progress-dashboard

# Push to GitHub
git push origin master

# Delete the feature branch (optional — keep if still working)
git branch -d feature/learner-progress-dashboard
```

Or directly on GitHub: Click "Merge pull request" → "Confirm merge".

---

## Commit Message Reference

```
<type>(<optional scope>): <short description>

[optional body: explain WHY this change was made]

[optional footer: closes #issue-number]
```

**Examples from our project:**
```
feat: implement authentication, curriculum APIs, and dynamic progress analytics

Adds JWT-based auth, course/chapter/unit CRUD endpoints, progress calculation
service with overall% and skill proficiency, and activity logging.

feat: build learner dashboard with curriculum navigation, skill charts, and full-stack integration

Adds React pages (Dashboard, Curriculum, Profile), all UI components,
Axios service layer, AuthContext, and Vite proxy configuration.

test: implement automated test suite, debugging analysis, and interview preparation

12 integration tests covering auth flows, curriculum API, progress calculations,
dynamic recalculation (58%→67%), and cross-learner data isolation (403).
```

