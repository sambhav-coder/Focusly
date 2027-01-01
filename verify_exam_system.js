const fs = require('fs');
const path = require('path');
const assert = require('assert');

global.window = global;
global.document = { createElement: () => ({}) };
global.fetch = async () => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(__dirname, 'data/flutter-catalog.json'), 'utf8')) });

require('./flutter.js');
const FL = global.window.FocuslyFlutter;
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/flutter-catalog.json'), 'utf8'));

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

check('36 Flutter/Dart Theory PDFs exist and are substantial', () => {
  let pdfCount = 0;
  catalog.modules.forEach((mod) => {
    mod.sections.forEach((sec) => {
      (sec.subtopics || []).forEach((topic) => {
        const pdfPath = path.join(__dirname, 'assets', 'pdfs', 'flutter', `${topic.id}.pdf`);
        assert(fs.existsSync(pdfPath), `Missing PDF: ${pdfPath}`);
        const stat = fs.statSync(pdfPath);
        assert(stat.size > 2500, `PDF too small (${stat.size}B): ${topic.id}.pdf`);
        pdfCount++;
      });
    });
  });
  assert.strictEqual(pdfCount, 36, `Expected 36 PDFs, got ${pdfCount}`);
});

check('All 8 assessments have 10 questions, 40 maxMarks, 28 passingMarks, 70% pass', () => {
  const slugs = catalog.modules.map((m) => m.slug);
  assert.strictEqual(slugs.length, 8);
  const seenTypes = new Set();
  slugs.forEach((slug) => {
    const bank = catalog.assessments[slug];
    assert(bank, `Missing assessment for ${slug}`);
    assert.strictEqual(bank.questions.length, 10, `${slug} should have 10 questions`);
    assert.strictEqual(bank.maxMarks, 40);
    assert.strictEqual(bank.passingMarks, 28);
    assert.strictEqual(bank.passingScore, 70);
    bank.questions.forEach((q) => {
      assert(q.id && q.type && q.concept && q.prompt && q.explanation, `Incomplete question in ${slug}`);
      seenTypes.add(q.type);
    });
  });
  ['mcq', 'multi_select', 'true_false', 'fill_blank', 'code_output', 'debugging', 'scenario', 'practical'].forEach((t) => {
    assert(seenTypes.has(t), `Missing question type: ${t}`);
  });
});

check('evaluateQuestion: MCQ/true_false/code_output (+4 / -1 / 0)', () => {
  const q = { id: 'q1', type: 'mcq', answer: 'Option A', concept: 'Widgets' };
  assert.deepStrictEqual(FL.evaluateQuestion(q, 'Option A').marks, 4);
  assert.strictEqual(FL.evaluateQuestion(q, 'Option A').status, 'correct');
  assert.strictEqual(FL.evaluateQuestion(q, 'Option B').marks, -1);
  assert.strictEqual(FL.evaluateQuestion(q, 'Option B').status, 'incorrect');
  assert.strictEqual(FL.evaluateQuestion(q, '').marks, 0);
  assert.strictEqual(FL.evaluateQuestion(q, null).status, 'unanswered');
});

check('evaluateQuestion: multi_select all-or-nothing', () => {
  const q = { id: 'q2', type: 'multi_select', answers: ['A', 'C'], concept: 'State' };
  assert.strictEqual(FL.evaluateQuestion(q, ['C', 'A']).marks, 4);
  assert.strictEqual(FL.evaluateQuestion(q, ['A']).marks, -1);
  assert.strictEqual(FL.evaluateQuestion(q, ['A', 'B', 'C']).marks, -1);
  assert.strictEqual(FL.evaluateQuestion(q, []).marks, 0);
});

check('evaluateQuestion: fill_blank normalization & acceptable array', () => {
  const q = { id: 'q3', type: 'fill_blank', answer: 'setState', acceptable: ['setState', 'setState()'], concept: 'Lifecycle' };
  assert.strictEqual(FL.evaluateQuestion(q, '  SETSTATE()  ').marks, 4);
  assert.strictEqual(FL.evaluateQuestion(q, 'setstate').marks, 4);
  assert.strictEqual(FL.evaluateQuestion(q, 'initState').marks, -1);
  assert.strictEqual(FL.evaluateQuestion(q, '   ').marks, 0);
});

check('scoreAttempt: 28/40 (70%) pass threshold & negative marking', () => {
  const qs = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, concept: i < 5 ? 'Dart' : 'UI' }));
  // 7 correct (+28), 3 unanswered (0) => 28/40 = 70% PASS
  const passMap = {};
  for (let i = 0; i < 7; i++) passMap[`q${i}`] = { status: 'correct', marks: 4 };
  const passRes = FL.scoreAttempt(qs, passMap);
  assert.strictEqual(passRes.marks, 28);
  assert.strictEqual(passRes.pct, 70);
  assert.strictEqual(passRes.passed, true);

  // 7 correct (+28), 1 incorrect (-1), 2 timeout (0) => 27/40 = 68% FAIL
  const failMap = { ...passMap, q7: { status: 'incorrect', marks: -1 }, q8: { status: 'timeout', marks: 0, timedOut: true } };
  const failRes = FL.scoreAttempt(qs, failMap);
  assert.strictEqual(failRes.marks, 27);
  assert.strictEqual(failRes.pct, 68);
  assert.strictEqual(failRes.passed, false);
  assert.strictEqual(failRes.timedOutCount, 1);
  assert.deepStrictEqual(failRes.weakConcepts, ['UI']);
});

console.log(`ALL ${passed} EXAM & THEORY CHECKS PASSED`);
