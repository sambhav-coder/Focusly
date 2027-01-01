const fs = require('fs');
const path = require('path');
const assert = require('assert');

global.window = global;
require('./badges.js');
const Badges = global.window.FocuslyBadges;
const apiAi = require('./api/ai.js');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

check('Focusly AI duplicate placeholder removed and [hidden] + auto-close fixed', () => {
  const dsa = fs.readFileSync(path.join(__dirname, 'dsa.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert(!dsa.includes('aiPlaceholderHtml'), 'Duplicate aiPlaceholderHtml still in dsa.js');
  assert(css.includes('.fl-ai-panel[hidden]'), 'Missing .fl-ai-panel[hidden] rule in styles.css');
  assert(app.includes('FocuslyAI.close()'), 'Missing FocuslyAI.close() on navigation in app.js');
});

check('Gemini error classification and response text extraction', () => {
  assert.strictEqual(apiAi.extractGeminiText({ text: '  Hello Dart  ' }), 'Hello Dart');
  assert.strictEqual(apiAi.extractGeminiText({ candidates: [{ content: { parts: [{ text: 'Fallback ' }, { text: 'Text' }] } }] }), 'Fallback Text');
  assert.strictEqual(apiAi.classifyGeminiError({ status: 403, message: 'API key invalid' }).code, 'invalid_api_key');
  assert.strictEqual(apiAi.classifyGeminiError({ status: 404, message: 'model not found' }).code, 'model_not_found');
  assert.strictEqual(apiAi.classifyGeminiError({ status: 429, message: 'RESOURCE_EXHAUSTED' }).code, 'quota_exceeded');
  assert.strictEqual(apiAi.classifyGeminiError({ status: 504, message: 'timeout' }).code, 'timeout');
});

check('Badge thresholds (25/50/75/100), non-rounding, idempotency, and course independence', () => {
  const r0 = Badges.evaluateCourses([{ courseId: 'dsa', courseName: 'DSA', completedModules: 3, totalModules: 20 }], []);
  assert.strictEqual(r0.earnedList.length, 0);
  assert.strictEqual(r0.progressByCourse[0].nextTier.id, 'bronze');

  const r1 = Badges.evaluateCourses([{ courseId: 'dsa', courseName: 'DSA', completedModules: 5, totalModules: 20 }], []);
  assert.deepStrictEqual(r1.earnedList.map(b => b.tier), ['bronze']);

  // Idempotent re-evaluation must not create duplicates
  const r1Again = Badges.evaluateCourses([{ courseId: 'dsa', courseName: 'DSA', completedModules: 5, totalModules: 20 }], r1.earnedList);
  assert.strictEqual(r1Again.newlyEarned.length, 0);
  assert.strictEqual(r1Again.earnedList.length, 1);

  // Full 100% + independent Flutter 50%
  const rMulti = Badges.evaluateCourses([
    { courseId: 'dsa', courseName: 'DSA', completedModules: 20, totalModules: 20 },
    { courseId: 'flutter', courseName: 'Flutter', completedModules: 4, totalModules: 8 }
  ], []);
  const dsaTiers = rMulti.earnedList.filter(b => b.course_id === 'dsa').map(b => b.tier).sort();
  const flTiers = rMulti.earnedList.filter(b => b.course_id === 'flutter').map(b => b.tier).sort();
  assert.deepStrictEqual(dsaTiers, ['bronze', 'diamond', 'gold', 'silver']);
  assert.deepStrictEqual(flTiers, ['bronze', 'silver']);

  // Zero-module course & non-rounding 24% check
  const rEdge = Badges.evaluateCourses([
    { courseId: 'empty', courseName: 'Empty', completedModules: 0, totalModules: 0 },
    { courseId: 'almost', courseName: 'Almost', completedModules: 24, totalModules: 100 }
  ], []);
  assert.strictEqual(rEdge.earnedList.length, 0);
});

check('Public profile route and SQL migration privacy/isolation', () => {
  const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const sql = fs.readFileSync(path.join(__dirname, 'docs/supabase-focusly-social-migration.sql'), 'utf8');
  assert(app.includes("cleanRaw.indexOf('/u/') === 0"), 'Missing /u/ route in app.js');
  assert(sql.includes('focusly.badges'), 'Missing focusly.badges table in migration');
  assert(sql.includes('focusly.get_public_profile'), 'Missing focusly.get_public_profile RPC');
  assert(sql.includes('AND is_public = TRUE'), 'Missing server-side is_public check in RPC');
  assert(sql.includes("bucket_id = 'focusly-avatars'"), 'Missing focusly-avatars bucket policies');
  assert(sql.includes("NOTIFY pgrst, 'reload schema'"), 'Missing PostgREST schema reload in migration');
});

check('4-tier Badge Showcase renders all 4 locked/earned emblems per course', () => {
  const res = Badges.evaluateCourses([
    { courseId: 'dsa', courseName: 'DSA with Java', completedModules: 3, totalModules: 20 },
    { courseId: 'flutter', courseName: 'Flutter Development', completedModules: 2, totalModules: 8 }
  ], []);
  const html = Badges.renderAchievementsSection(res);
  assert(html.includes('YOUR ACHIEVEMENTS'), 'Missing Your Achievements header');
  ['BRONZE BADGE', 'SILVER BADGE', 'GOLD BADGE', 'DIAMOND BADGE'].forEach(lbl => {
    assert(html.includes(lbl), `Missing badge tier in showcase: ${lbl}`);
  });
  assert(html.includes('Locked') && html.includes('Earned ✓'), 'Missing Locked and Earned states in showcase');
});

console.log(`ALL ${passed} FINAL MASTER CHECKS PASSED`);
