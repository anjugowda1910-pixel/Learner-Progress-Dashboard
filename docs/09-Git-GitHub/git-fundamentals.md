# Git Fundamentals

## What is Git?

**Git** is a distributed version control system — it tracks every change you make to your code, allowing you to:
- See the history of every file (who changed what, when, and why)
- Revert to any previous state
- Work on features in isolation (branches) without breaking main code
- Collaborate with other developers (merge changes)

**Real-world analogy:** Git is like "track changes" in Microsoft Word, but for entire codebases. Every save point (commit) is a snapshot of the entire project at that moment.

---

## Our Git Setup

```bash
# Initialized at project root
d:\Learner Progress Dashboard\
├── .git/                    ← Git repository data (managed by Git)
├── .gitignore               ← Files Git should ignore
├── client/                  ← React frontend (tracked)
├── server/                  ← Node.js backend (tracked)
└── docs/                    ← Documentation (tracked)
```

Git was initialized with: `git init`

---

## The Three Zones

```
Working Directory          Staging Area             Repository
(your files)               (git add)                (git commit)

file1.js  ──modified──→  staged changes  ──commit──→  snapshot #6
file2.js  ──unchanged──→                             snapshot #5
file3.js  ──untracked──                              snapshot #4
                                                     ...
```

1. **Working Directory** — Files you see in your editor; your current state
2. **Staging Area (Index)** — Changes you've marked as "ready to commit"
3. **Repository** — Permanent history of committed snapshots

---

## Core Commands

### `git status`
Shows the current state of your working directory:
```bash
git status

# Output:
On branch main
Changes not staged for commit:
  modified:   client/src/App.jsx

Untracked files:
  docs/09-Git-GitHub/git-fundamentals.md
```

### `git add`
Stage changes for the next commit:
```bash
git add server/models/User.js       # Stage one file
git add server/                     # Stage entire directory
git add .                           # Stage everything
```

### `git commit`
Save a permanent snapshot with a message:
```bash
git commit -m "feat: add user authentication with JWT"
```

### `git log`
View commit history:
```bash
git log --oneline

# Output:
7884853 test: implement automated test suite
c187e20 feat: build learner dashboard with curriculum navigation
31e987c feat: implement authentication and progress APIs
6f270b3 feat: create database models and seed script
6de07b4 feat: initialise React and Express with health-check
```

### `git diff`
See what changed in your working directory:
```bash
git diff                    # Unstaged changes
git diff --staged           # Staged changes (ready to commit)
git diff abc123..def456     # Between two commits
```

---

## The `.gitignore` File

Tells Git to completely ignore certain files/directories:

```gitignore
# Dependencies (too large, reinstallable with npm install)
node_modules/

# Environment variables (contains secrets — NEVER commit)
.env
*.env

# Build output (generated, not source)
dist/
build/

# MongoDB data files (binary, not code)
data/

# OS files
.DS_Store
Thumbs.db

# IDE files
.vscode/settings.json
```

**Why `node_modules/`?** It contains thousands of files (often 500MB+). It's always generated from `package.json`, so there's no reason to version-control it. Anyone who clones the repo runs `npm install` to reinstall.

---

## Commit Message Convention — Conventional Commits

We follow the **Conventional Commits** specification:

```
<type>: <short description>

Types:
  feat:     A new feature
  fix:      A bug fix
  docs:     Documentation only
  test:     Adding or updating tests
  refactor: Code change without new feature or bug fix
  chore:    Build process or tooling changes
```

**Our commit history:**
```
7884853 test: implement automated test suite, debugging analysis, and interview preparation
c187e20 feat: build learner dashboard with curriculum navigation, skill charts, and full-stack integration
31e987c feat: implement authentication, curriculum APIs, and dynamic progress analytics
6f270b3 feat: create database models and seed script for Spanish A1 curriculum
6de07b4 feat: initialise React and Express with health-check and MongoDB connection
```

Good commit messages:
- ✅ `feat: add JWT authentication middleware`
- ✅ `fix: correct progress percentage calculation for 0-unit courses`
- ❌ `updated stuff`
- ❌ `WIP`
- ❌ `final final FINAL`

---

## Branching

A **branch** is an independent line of development:

```bash
git branch                          # List branches
git checkout -b feature/new-feature # Create + switch to new branch
git checkout main                   # Switch back to main
git merge feature/new-feature       # Merge feature into main
```

**Why branch?**
- Main branch always stays stable
- Feature development is isolated — a broken feature doesn't break the whole app
- Multiple developers can work on different features simultaneously

```
main:    ─── commit1 ─── commit2 ─── commit3 ─── (merge) ───→
                                         ↑              ↑
feature:                          branch ─── commitA ─── commitB ─┘
```

---

## Undoing Changes

```bash
# Undo unstaged changes to a file (restore from last commit)
git checkout -- client/src/App.jsx

# Unstage a file (move from staging back to working directory)
git restore --staged server/models/User.js

# Undo the last commit (keep changes in working directory)
git reset --soft HEAD~1

# View what a file looked like at a specific commit
git show abc1234:server/models/User.js
```

> ⚠️ Never use `git reset --hard` unless you're sure — it discards your working directory changes permanently.

