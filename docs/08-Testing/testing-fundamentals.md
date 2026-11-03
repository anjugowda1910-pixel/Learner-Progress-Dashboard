# Testing Fundamentals

## Why We Test

Writing code is only half the job. Testing proves that code works correctly — and continues to work when you change other parts of the system.

**Without tests:**
- You fix a bug → accidentally break another feature
- You can't tell if the API still returns the right data after a refactor
- Every demo requires manual clicking through the entire app

**With tests:**
- Changes are validated automatically
- Regressions are caught before they reach users
- The test suite documents expected behavior

---

## Types of Tests

### Unit Tests
Test one function in isolation, with all dependencies mocked.

```js
// Test only the progress formula, not the database
test('calculatePercentage returns 58 for 7/12', () => {
  const result = Math.round((7 / 12) * 100);
  expect(result).toBe(58);
});
```

**Scope:** Single function or utility
**Speed:** Milliseconds
**Dependencies:** None (mocked)

### Integration Tests
Test multiple components working together — usually a controller + service + database.

```js
// Test the full login flow: HTTP request → controller → database → response
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'alex@lingotran.com', password: 'password123' })
});
const data = await response.json();
assert(data.success === true);
assert(typeof data.token === 'string');
```

**Scope:** Multiple modules working together
**Speed:** Seconds (requires running server + database)
**Dependencies:** Real or test database

### End-to-End (E2E) Tests
Test the entire application from the user's perspective — browser interactions included.

```js
// Puppeteer or Playwright example
await page.goto('http://localhost:5173');
await page.fill('[data-testid="email"]', 'alex@lingotran.com');
await page.fill('[data-testid="password"]', 'password123');
await page.click('[data-testid="login-btn"]');
await expect(page.locator('.progress-card')).toContainText('58%');
```

**Scope:** Full stack (browser → API → database)
**Speed:** Minutes
**Dependencies:** Running full application

---

## Our Test Suite

`server/test/fullStackTest.js` contains **12 integration tests** using Node.js native `fetch`. This is the most practical type of testing for a full-stack internship project.

**Tests cover:**
1. Health check (`GET /api/health`)
2. Valid login → receives token
3. Invalid password → 401
4. `/api/auth/me` with token → returns user
5. Missing token → 401
6. Duplicate email registration → error
7. Get all courses → array
8. Course hierarchy → 3 chapters, 12 units
9. Dashboard metrics → 58% overall
10. Skill analytics → all 4 skills present
11. Dynamic progress recalculation → 58% → 67%
12. Cross-learner data isolation → 403

---

## Test Structure — AAA Pattern

Every test follows: **Arrange, Act, Assert**

```js
// Test: Valid login returns token
const test_login = async () => {
  // ARRANGE — prepare the request
  const loginData = {
    email: 'alex@lingotran.com',
    password: 'password123'
  };

  // ACT — run the operation
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(loginData)
  });
  const data = await response.json();

  // ASSERT — verify the outcome
  assert(response.status === 200, 'Status should be 200');
  assert(data.success === true, 'Response should be successful');
  assert(typeof data.token === 'string', 'Token should be a string');

  return data.token; // Pass token to subsequent tests
};
```

---

## Test Result Categories

| Result | Meaning |
|---|---|
| ✅ PASS | Behavior is correct |
| ❌ FAIL | Bug found — assertion failed |
| 🔴 ERROR | Test itself crashed (not an assertion) |
| ⏭️ SKIP | Test not run (e.g., previous test failed and this depends on it) |

---

## Running Tests

```bash
# 1. Ensure MongoDB is running
# 2. Re-seed database (tests may have modified data)
cd server && npm run seed

# 3. Start server
npm run dev

# 4. In a new terminal, run tests
node test/fullStackTest.js
```

**Expected output:**
```
🧪 Lingotran Learner Progress Dashboard — Full Stack Test Suite
================================================================
✅ PASS [1] Health check — server and database connected
✅ PASS [2] Valid login returns JWT token
✅ PASS [3] Invalid password returns 401
✅ PASS [4] Protected route /me returns user data
✅ PASS [5] Missing token returns 401 Unauthorized
✅ PASS [6] Duplicate email registration rejected
✅ PASS [7] Course list returns array of courses
✅ PASS [8] Course hierarchy — 3 chapters, 12 units
✅ PASS [9] Dashboard metrics — 58% baseline
✅ PASS [10] Skill analytics — 4 skill pillars
✅ PASS [11] Dynamic recalculation — 58% → 67% after completion
✅ PASS [12] Cross-learner data isolation (403)

Results: 12/12 passed ✅
```

---

## Why Tests Must Be Independent

Tests should not depend on each other's side effects:

```js
// ❌ Bad — Test 2 depends on Test 1 having created a user
test1: Register user
test2: Login (assumes user from test1 exists)

// ✅ Good — Seed database before ALL tests to establish known state
beforeAll: seed database
test1: Login with seeded alex@lingotran.com
test2: Test 401 for wrong password
```

Our seed script ensures a consistent baseline before running tests.

