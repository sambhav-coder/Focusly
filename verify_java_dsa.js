const fs = require('fs');
const path = require('path');
const assert = require('assert');

const dsaCat = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/dsa-catalog.json'), 'utf8'));
const javaCat = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/dsa-java-catalog.json'), 'utf8'));
const audit = JSON.parse(fs.readFileSync(path.join(__dirname, 'docs/java-dsa-audit-report.json'), 'utf8'));
const dsaJs = fs.readFileSync(path.join(__dirname, 'dsa.js'), 'utf8');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

check('Original Striver A2Z catalog preserved (20 modules, 511 items)', () => {
  const mods = new Set(dsaCat.items.map(i => i.module_order));
  assert.strictEqual(mods.size, 20);
  assert.strictEqual(dsaCat.items.length, 511);
  assert.strictEqual(dsaCat.items.filter(i => i.item_type === 'theory').length, 42);
  assert.strictEqual(dsaCat.items.filter(i => i.item_type === 'question').length, 453);
  assert.strictEqual(dsaCat.items.filter(i => i.item_type === 'contest').length, 16);
});

check('Java catalog has 18 modules, 37 subsections, 106 concepts & valid IDs', () => {
  assert.strictEqual(javaCat.summary.excel_modules, 18);
  assert.strictEqual(javaCat.summary.excel_subsections, 37);
  assert.strictEqual(javaCat.items.length, 106);

  const dsaIdSet = new Set(dsaCat.items.map(i => i.id));
  const counts = javaCat.summary.concept_mapping_counts;
  const totalMapped = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.strictEqual(totalMapped, 106);

  javaCat.items.forEach(entry => {
    assert(entry.id && entry.concept_title && entry.primary_resource);
    entry.mapped_dsa_ids.forEach(id => {
      assert(dsaIdSet.has(id), `Mapped DSA ID missing in catalog: ${id}`);
    });
  });
});

check('Video audit reconciliation is exact', () => {
  const vr = audit.video_reconciliation;
  assert.strictEqual(vr.total_primary_resources, 106);
  assert.strictEqual(vr.total_backup_resources, 106);
  assert.strictEqual(vr.total_resource_entries, 212);
  assert.strictEqual(vr.total_verified_unique_videos + vr.total_unverified_url_unique, vr.total_unique_videos_or_refs);
  assert.strictEqual(audit.unmapped_or_unverified_videos.length, vr.total_unmapped_or_unverified_entries);
});

check('dsa.js keeps Striver C++ (track=dsa) and Java (track=dsa_java) independent', () => {
  assert(dsaJs.includes('dsa-tab-cpp') && dsaJs.includes('dsa-tab-java'));
  assert(dsaJs.includes("loadLessonRecords('dsa')"));
  assert(dsaJs.includes("loadLessonRecords('dsa_java')"));
  assert(dsaJs.includes("saveLessonNote('dsa_java'"));
  assert(dsaJs.includes("setLessonStatus('dsa_java'"));
});

console.log(`ALL ${passed} JAVA DSA CHECKS PASSED`);
