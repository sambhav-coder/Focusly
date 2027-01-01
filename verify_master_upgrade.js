const fs = require('fs');
const path = require('path');
const assert = require('assert');

const apiAi = require('./api/ai.js');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

check('All 36 PDFs have embedded TrueType fonts (/FontFile2) and zero raster images', () => {
  const dir = path.join(__dirname, 'assets', 'pdfs', 'flutter');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.pdf'));
  assert.strictEqual(files.length, 36);
  files.forEach(f => {
    const buf = fs.readFileSync(path.join(dir, f));
    assert(buf.includes('/FontFile2'), `Missing embedded TTF /FontFile2 in ${f}`);
    assert(!buf.includes('/Subtype /Image'), `Unexpected raster image in ${f}`);
    assert(buf.length > 40000, `PDF unexpectedly small (${buf.length}B): ${f}`);
  });
});

check('Gemini MODEL_REGISTRY has verified 3-tier models', () => {
  assert.strictEqual(apiAi.MODEL_REGISTRY.tier1.id, 'gemini-2.5-flash-lite');
  assert.strictEqual(apiAi.MODEL_REGISTRY.tier2.id, 'gemini-2.5-flash');
  assert.strictEqual(apiAi.MODEL_REGISTRY.tier3.id, 'gemini-2.5-pro');
  assert.strictEqual(apiAi.getFallbackChain(3).map(m => m.id).join(','), 'gemini-2.5-pro,gemini-2.5-flash,gemini-2.5-flash-lite');
  assert.strictEqual(apiAi.getFallbackChain(2).map(m => m.id).join(','), 'gemini-2.5-flash,gemini-2.5-flash-lite');
  assert.strictEqual(apiAi.getFallbackChain(1).map(m => m.id).join(','), 'gemini-2.5-flash-lite');
});

check('classifyComplexity routes simple / medium / complex questions accurately', () => {
  assert.strictEqual(apiAi.classifyComplexity('What is an enum in Dart?').tier, 1);
  assert.strictEqual(apiAi.classifyComplexity('Explain the difference between StatefulWidget and StatelessWidget with examples.').tier, 2);
  assert.strictEqual(apiAi.classifyComplexity('Debug this complex Flutter state synchronization issue and suggest an efficient architecture.').tier, 3);
});

check('No GEMINI_API_KEY or hardcoded API keys in client files', () => {
  const clientFiles = ['index.html', 'ai.js', 'app.js', 'cloud.js', 'dsa.js', 'flutter.js', 'profile.js'];
  clientFiles.forEach(f => {
    const txt = fs.readFileSync(path.join(__dirname, f), 'utf8');
    assert(!txt.includes('GEMINI_API_KEY'), `GEMINI_API_KEY leaked in ${f}`);
    assert(!/AIza[0-9A-Za-z_-]{20,}/.test(txt), `Google API key pattern found in ${f}`);
  });
});

check('Focusly AI triggers wired in all 3 required locations', () => {
  const fl = fs.readFileSync(path.join(__dirname, 'flutter.js'), 'utf8');
  const dsa = fs.readFileSync(path.join(__dirname, 'dsa.js'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert(html.includes('<script src="ai.js"></script>'), 'ai.js missing from index.html');
  assert(fl.includes('id="fl-th-ai"'), 'Missing AI button in Flutter Theory PDF Viewer');
  assert(fl.includes('id="fl-rm-ai"'), 'Missing AI button in Flutter Learning Room');
  assert(dsa.includes('id="dsa-room-ai"'), 'Missing AI button in DSA Learning Room');
});

check('Password recovery UI & Supabase Auth methods wired in cloud.js and app.js', () => {
  const cloud = fs.readFileSync(path.join(__dirname, 'cloud.js'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert(cloud.includes('resetPasswordForEmail'), 'Missing resetPasswordForEmail in cloud.js');
  assert(cloud.includes('updateUser({ password:'), 'Missing updateUser password in cloud.js');
  assert(app.includes('id="li-forgot"'), 'Missing Forgot Password link on Login screen');
  assert(app.includes('showForgotPassword'), 'Missing showForgotPassword in app.js');
  assert(app.includes('showResetPassword'), 'Missing showResetPassword in app.js');
  assert(app.includes('PASSWORD_RECOVERY'), 'Missing PASSWORD_RECOVERY listener in app.js');
});

console.log(`ALL ${passed} MASTER UPGRADE CHECKS PASSED`);
