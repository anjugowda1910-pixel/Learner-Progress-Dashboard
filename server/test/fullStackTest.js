/**
 * Lingotran Full-Stack Automated Test Suite
 * Executes end-to-end assertions against the live Express REST API and MongoDB database.
 */

const BASE_URL = 'http://localhost:5000/api';

const results = [];

function recordTest(testCase, category, expected, actual, passed) {
  results.push({
    testCase,
    category,
    expected,
    actual,
    status: passed ? 'PASSED' : 'FAILED',
  });
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} [${category}] ${testCase}: ${passed ? 'PASSED' : 'FAILED'}`);
  if (!passed) {
    console.log(`   Expected: ${expected}`);
    console.log(`   Actual:   ${actual}`);
  }
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('🚀 STARTING LINGOTRAN FULL-STACK VERIFICATION TEST SUITE');
  console.log(`Target: ${BASE_URL}`);
  console.log('================================================================\n');

  let authToken = null;
  let demoUserId = null;
  let courseId = null;
  let targetUnitId = null;

  // -------------------------------------------------------------
  // SUITE 1: System Health & Server Connectivity
  // -------------------------------------------------------------
  try {
    const res = await fetch(`${BASE_URL}/health`);
    const json = await res.json();
    const isHealthy = res.status === 200 && json.success === true && json.database === 'connected';
    recordTest(
      'Health check endpoint returns HTTP 200 with database connected',
      'System Health',
      'HTTP 200, success: true, database: "connected"',
      `HTTP ${res.status}, success: ${json.success}, database: "${json.database}"`,
      isHealthy
    );
  } catch (err) {
    recordTest('Health check endpoint reachable', 'System Health', 'Reachable', err.message, false);
  }

  // -------------------------------------------------------------
  // SUITE 2: Authentication & Authorization (Phase 5)
  // -------------------------------------------------------------
  // Test 2.1: Valid Login
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alex@lingotran.com', password: 'password123' }),
    });
    const json = await res.json();
    authToken = json.token;
    demoUserId = json.user?.id;
    const passed = res.status === 200 && !!authToken && json.user.email === 'alex@lingotran.com';
    recordTest(
      'Valid login issues signed JWT token and user profile',
      'Authentication',
      'HTTP 200 with JWT token for alex@lingotran.com',
      `HTTP ${res.status}, Token: ${authToken ? 'Issued' : 'Missing'}`,
      passed
    );
  } catch (err) {
    recordTest('Valid login', 'Authentication', 'HTTP 200', err.message, false);
  }

  // Test 2.2: Invalid Login (Bad Password)
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alex@lingotran.com', password: 'wrongpassword' }),
    });
    recordTest(
      'Login with incorrect password rejects with HTTP 401',
      'Authentication',
      'HTTP 401 Unauthorized',
      `HTTP ${res.status}`,
      res.status === 401
    );
  } catch (err) {
    recordTest('Invalid password rejection', 'Authentication', 'HTTP 401', err.message, false);
  }

  // Test 2.3: Protected /api/auth/me with Bearer Token
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    const passed = res.status === 200 && json.user?.email === 'alex@lingotran.com';
    recordTest(
      'Protected /api/auth/me returns authenticated user identity',
      'Authentication',
      'HTTP 200 with user alex@lingotran.com',
      `HTTP ${res.status}, user: ${json.user?.email}`,
      passed
    );
  } catch (err) {
    recordTest('Protected user profile retrieval', 'Authentication', 'HTTP 200', err.message, false);
  }

  // Test 2.4: Protected route rejection without token
  try {
    const res = await fetch(`${BASE_URL}/auth/me`);
    recordTest(
      'Protected endpoint rejects request lacking JWT with HTTP 401',
      'Security',
      'HTTP 401 Unauthorized',
      `HTTP ${res.status}`,
      res.status === 401
    );
  } catch (err) {
    recordTest('Missing token security rejection', 'Security', 'HTTP 401', err.message, false);
  }

  // Test 2.5: Duplicate Registration Validation
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Duplicate',
        email: 'alex@lingotran.com',
        password: 'password123',
      }),
    });
    recordTest(
      'Registration with duplicate email rejects with HTTP 400',
      'Authentication',
      'HTTP 400 Conflict/Bad Request',
      `HTTP ${res.status}`,
      res.status === 400
    );
  } catch (err) {
    recordTest('Duplicate email rejection', 'Authentication', 'HTTP 400', err.message, false);
  }

  // -------------------------------------------------------------
  // SUITE 3: Curriculum & Courses (Phase 4)
  // -------------------------------------------------------------
  // Test 3.1: Get All Courses
  try {
    const res = await fetch(`${BASE_URL}/courses`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    courseId = json.data?.[0]?._id;
    const passed = res.status === 200 && json.count >= 1 && !!courseId;
    recordTest(
      'Get courses endpoint returns populated course list',
      'Curriculum',
      'HTTP 200 with count >= 1',
      `HTTP ${res.status}, Count: ${json.count}`,
      passed
    );
  } catch (err) {
    recordTest('Get courses', 'Curriculum', 'HTTP 200', err.message, false);
  }

  // Test 3.2: Get Course Hierarchy (Course -> Chapters -> Units)
  try {
    const res = await fetch(`${BASE_URL}/courses/${courseId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    const chapters = json.data?.chapters || [];
    const totalUnits = chapters.reduce((acc, c) => acc + (c.units?.length || 0), 0);
    targetUnitId = chapters[1]?.units?.[3]?._id; // Unit 2.4 (in_progress)
    const passed = res.status === 200 && chapters.length === 3 && totalUnits === 12;
    recordTest(
      'Course hierarchy returns 3 chapters and 12 nested units',
      'Curriculum',
      'HTTP 200, 3 chapters, 12 nested units',
      `HTTP ${res.status}, ${chapters.length} chapters, ${totalUnits} units`,
      passed
    );
  } catch (err) {
    recordTest('Course hierarchy', 'Curriculum', 'HTTP 200', err.message, false);
  }

  // -------------------------------------------------------------
  // SUITE 4: Business Logic & Progress Calculations (Phase 6)
  // -------------------------------------------------------------
  // Test 4.1: Dashboard Summary Endpoint
  let initialProgress = null;
  try {
    const res = await fetch(`${BASE_URL}/progress/summary`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    initialProgress = json.data?.progress?.overallProgressPercentage;
    const passed =
      res.status === 200 &&
      json.data?.progress?.totalUnits === 12 &&
      json.data?.progress?.completedUnits === 7 &&
      json.data?.progress?.inProgressUnits === 3 &&
      json.data?.progress?.yetToStartUnits === 2 &&
      initialProgress === 58;

    recordTest(
      'Dashboard summary calculates exact baseline metrics (58% Overall, 7/12 units)',
      'Analytics Engine',
      'HTTP 200, 58% overall, 7 completed, 3 in-progress, 2 yet-to-start',
      `HTTP ${res.status}, ${initialProgress}% overall, ${json.data?.progress?.completedUnits} completed, ${json.data?.progress?.inProgressUnits} in-progress, ${json.data?.progress?.yetToStartUnits} yet-to-start`,
      passed
    );
  } catch (err) {
    recordTest('Dashboard summary metrics', 'Analytics Engine', 'HTTP 200', err.message, false);
  }

  // Test 4.2: Skill Progress Metrics (4 Pillars)
  try {
    const res = await fetch(`${BASE_URL}/progress/summary`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const json = await res.json();
    const skills = json.data?.skillProgress || {};
    const passed =
      skills.listening > 0 &&
      skills.speaking > 0 &&
      skills.reading > 0 &&
      skills.writing > 0;
    recordTest(
      'Multi-dimensional skill analytics populated across all 4 pillars',
      'Analytics Engine',
      'Listening, Speaking, Reading, Writing all > 0%',
      `Listening: ${skills.listening}%, Speaking: ${skills.speaking}%, Reading: ${skills.reading}%, Writing: ${skills.writing}%`,
      passed
    );
  } catch (err) {
    recordTest('Skill progress metrics', 'Analytics Engine', 'All 4 skills present', err.message, false);
  }

  // Test 4.3: Dynamic Progress Recalculation (Complete Unit 2.4)
  try {
    const updateRes = await fetch(`${BASE_URL}/progress/${targetUnitId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status: 'completed', scorePercentage: 92 }),
    });
    const updateJson = await updateRes.json();

    // Re-query summary to test dynamic recalculation
    const newSummaryRes = await fetch(`${BASE_URL}/progress/summary`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const newSummaryJson = await newSummaryRes.json();
    const newOverall = newSummaryJson.data?.progress?.overallProgressPercentage;
    const newCompleted = newSummaryJson.data?.progress?.completedUnits;

    // Expected: 8 completed out of 12 = round(8/12 * 100) = 67%
    const passed = updateRes.status === 200 && newCompleted === 8 && newOverall === 67;
    recordTest(
      'Completing a unit triggers real-time dynamic recalculation (58% -> 67%)',
      'Dynamic Recalculation',
      '8 completed units, 67% overall progress',
      `${newCompleted} completed units, ${newOverall}% overall progress`,
      passed
    );
  } catch (err) {
    recordTest('Dynamic progress recalculation', 'Dynamic Recalculation', '67%', err.message, false);
  }

  // -------------------------------------------------------------
  // SUITE 5: Security & Cross-Learner Isolation (Phase 5)
  // -------------------------------------------------------------
  try {
    // Attempt to access another fictitious user ID
    const fictitiousId = '65f000000000000000000099';
    const res = await fetch(`${BASE_URL}/progress/${fictitiousId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    recordTest(
      'Learner cannot access another learner’s progress data (HTTP 403 Forbidden)',
      'Security & Isolation',
      'HTTP 403 Forbidden',
      `HTTP ${res.status}`,
      res.status === 403
    );
  } catch (err) {
    recordTest('Learner isolation check', 'Security & Isolation', 'HTTP 403', err.message, false);
  }

  // -------------------------------------------------------------
  // SUMMARY REPORT GENERATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('📊 FINAL TEST RESULTS SUMMARY');
  console.log('================================================================');
  const total = results.length;
  const passedCount = results.filter((r) => r.status === 'PASSED').length;
  const failedCount = total - passedCount;
  console.log(`Total Tests Executed: ${total}`);
  console.log(`Tests Passed:         ${passedCount} / ${total} (${Math.round((passedCount / total) * 100)}%)`);
  console.log(`Tests Failed:         ${failedCount}`);
  console.log('================================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTestSuite();

