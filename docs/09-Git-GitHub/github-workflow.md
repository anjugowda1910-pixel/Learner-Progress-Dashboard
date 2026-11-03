# GitHub Workflow

## Git vs. GitHub

| Git | GitHub |
|---|---|
| Local tool installed on your computer | Cloud platform hosting Git repositories |
| Works offline | Requires internet |
| Tracks version history | Adds collaboration features (PRs, Issues, Actions) |
| `git commit`, `git branch` | `git push`, `git pull`, Pull Requests |

**Analogy:** Git is the technology (like email). GitHub is the platform (like Gmail).

---

## Connecting to GitHub

### 1. Create a repository on GitHub
Go to [github.com](https://github.com) → New Repository → Name: `lingotran-learner-progress-dashboard` → Public/Private → **Do NOT** initialize with README (we already have one).

### 2. Add the remote
```bash
cd "d:\Learner Progress Dashboard"
git remote add origin https://github.com/your-username/lingotran-learner-progress-dashboard.git
```

### 3. Push your code
```bash
git push -u origin main
```

`-u` sets the upstream — future pushes just need `git push`.

---

## The Professional GitHub Workflow

### Feature Branch Workflow

```
1. Start from main (always up to date)
   git checkout main
   git pull origin main

2. Create a feature branch
   git checkout -b feature/learner-progress-dashboard

3. Make commits as you build
   git add .
   git commit -m "feat: add progress calculation service"
   git add .
   git commit -m "feat: add dashboard summary endpoint"

4. Push the branch to GitHub
   git push -u origin feature/learner-progress-dashboard

5. Create a Pull Request on GitHub
   - Title: "feat: Learner Progress Dashboard"
   - Description: What was built, how to test, screenshots

6. Code review (mentor reviews PR)

7. Merge PR into main
   git checkout main
   git pull origin main

8. Delete the feature branch
   git branch -d feature/learner-progress-dashboard
```

---

## Our Branch: `feature/learner-progress-dashboard`

For this internship project, create one feature branch that contains all your work:

```bash
cd "d:\Learner Progress Dashboard"
git checkout -b feature/learner-progress-dashboard
git push -u origin feature/learner-progress-dashboard
```

This lets Harshan (mentor) do a code review via Pull Request before it's merged to `main`.

---

## Pull Request (PR) Best Practices

A good PR description includes:

```markdown
## What this PR does
Implements the Lingotran Learner Progress Dashboard — a full-stack web application
that allows learners to track their Spanish A1 course progress, view skill analytics,
and navigate the curriculum.

## Features implemented
- JWT authentication (register, login, protected routes)
- Course/Chapter/Unit curriculum navigation
- Progress tracking with real-time percentage updates
- Skill proficiency analytics (speaking, listening, reading, writing)
- Recent activity feed
- Search and filtering on units

## How to test
1. Start MongoDB: `mongod.exe --dbpath ./data/db`
2. Seed database: `cd server && npm run seed`
3. Start backend: `npm run dev`
4. Start frontend: `cd ../client && npm run dev`
5. Login with `alex@lingotran.com` / `password123`
6. Run automated tests: `node server/test/fullStackTest.js`

## Screenshots
[Dashboard screenshot]
[Curriculum navigation screenshot]
```

---

## Keeping Your Branch Up to Date

If `main` receives new commits while you're working on your branch:

```bash
git checkout main
git pull origin main           # Get latest main
git checkout feature/my-branch
git rebase main                # Replay your commits on top of updated main
```

Or:
```bash
git merge main                 # Merge main into your branch (creates merge commit)
```

`rebase` produces a cleaner linear history. `merge` is safer for shared branches.

---

## GitHub Features for This Project

### Issues — Track Tasks
Create an issue for each pending task:
- `Issue #1: Add unit completion flow`
- `Issue #2: Implement skill analytics`
- Reference in commit: `git commit -m "feat: add skill analytics (closes #2)"`

### README.md — Project Landing Page
GitHub renders your root `README.md` as the repository homepage. Ours includes:
- Project description
- Tech stack
- Setup instructions
- Demo credentials
- API endpoint table
- Screenshots

### GitHub Actions (Future)
Automate test runs on every push:
```yaml
# .github/workflows/test.yml
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm install && npm test
```

---

## Common Git/GitHub Problems and Fixes

| Problem | Fix |
|---|---|
| `rejected — non-fast-forward` | `git pull origin main` then push again |
| Committed `.env` accidentally | Remove from history with `git filter-branch` or BFG; rotate secrets |
| Merge conflict | Edit conflicted files, `git add .`, `git commit` |
| Wrong branch | `git stash`, `git checkout correct-branch`, `git stash pop` |
| Want to undo last commit | `git reset --soft HEAD~1` (keeps changes) |
| `node_modules` accidentally committed | Add to `.gitignore`, `git rm -r --cached node_modules/`, commit |

