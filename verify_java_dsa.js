const fs = require('fs');
const path = require('path');
const assert = require('assert');

const dsaCat = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/dsa-catalog.json'), 'utf8'));
const javaCat = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/dsa-java-catalog.json'), 'utf8'));
const audit = JSON.parse(fs.readFileSync(path.join(__dirname, 'docs/java-dsa-audit-report.json'), 'utf8'));

// Mock browser globals + isolated FocuslyCloud for behavioral testing
const mockCloudStore = { dsa: {}, dsa_java: {} };
global.window = global;
global.window.location = { origin: 'http://localhost:8080', search: '' };
function makeMockEl() {
  return {
    innerHTML: '',
    hidden: false,
    textContent: '',
    value: '',
    className: '',
    classList: { toggle: () => {}, add: () => {}, remove: () => {} },
    setAttribute: () => {},
    getAttribute: () => '',
    addEventListener: () => {},
    replaceWith: () => {},
    querySelector: () => makeMockEl(),
    querySelectorAll: () => []
  };
}
global.document = { createElement: () => makeMockEl() };
global.fetch = async (url) => {
  if (url.includes('dsa-java-catalog.json')) return { ok: true, json: async () => javaCat };
  return { ok: true, json: async () => dsaCat };
};
global.window.FocuslyCloud = {
  loadLessonRecords: async (track) => ({ ok: true, records: { ...(mockCloudStore[track] || {}) } }),
  setLessonStatus: async (track, id, status) => {
    mockCloudStore[track] = mockCloudStore[track] || {};
    mockCloudStore[track][id] = { ...(mockCloudStore[track][id] || {}), status };
    return { ok: true, status, updatedAt: new Date().toISOString() };
  },
  saveLessonNote: async (track, id, notes, status) => {
    mockCloudStore[track] = mockCloudStore[track] || {};
    mockCloudStore[track][id] = { status: status || 'not_started', notes };
    return { ok: true, updatedAt: new Date().toISOString() };
  }
};

require('./dsa.js');
const DSA = global.window.FocuslyDSA;

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log('PASS:', name);
}

(async () => {
  await check('Original Striver A2Z catalog preserved (20 modules, 511 items)', async () => {
    const c = await DSA.loadCatalog();
    const mods = new Set(c.items.map(i => i.module_order));
    assert.strictEqual(mods.size, 20);
    assert.strictEqual(c.items.length, 511);
    assert.strictEqual(c.items.filter(i => i.item_type === 'theory').length, 42);
    assert.strictEqual(c.items.filter(i => i.item_type === 'question').length, 453);
    assert.strictEqual(c.items.filter(i => i.item_type === 'contest').length, 16);
  });

  await check('Java catalog loads 106 Excel + 2 Legacy Restored M1S1 concepts (108 total)', async () => {
    const jc = await DSA.loadJavaCatalog();
    assert.strictEqual(jc.summary.excel_modules, 18);
    assert.strictEqual(jc.summary.excel_subsections, 37);
    const excelItems = jc.items.filter(x => x.source_type !== 'legacy_restored' && !String(x.source_type || '').startsWith('audit_'));
    const legacyItems = jc.items.filter(x => x.source_type === 'legacy_restored');
    assert.strictEqual(excelItems.length, 106);
    assert.strictEqual(legacyItems.length, 2);
    assert.strictEqual(jc.items.length, 154);
    assert.strictEqual(jc.by_dsa_item_id['a2z-17132'][0].primary_resource.videoId, 'wn49bJOYAZM');
    assert.strictEqual(jc.by_dsa_item_id['a2z-17132'][0].origin_label, 'Legacy Restored Resource');
    assert.strictEqual(jc.by_dsa_item_id['a2z-17138'][0].primary_resource.videoId, 'TAtrPoaJ7gc');
    assert.strictEqual(jc.by_dsa_item_id['a2z-17138'][0].origin_label, 'Legacy Restored Resource');

    const dsaIdSet = new Set(dsaCat.items.map(i => i.id));
    jc.items.forEach(entry => {
      assert(entry.id && entry.concept_title && (entry.primary_resource || entry.mapping_status === 'NO_RESOURCE'));
      entry.mapped_dsa_ids.forEach(id => assert(dsaIdSet.has(id), `Missing DSA ID: ${id}`));
      if (entry.primary_resource && entry.primary_resource.videoId) {
        assert.strictEqual(entry.primary_resource.verifiedUrl, true);
        assert.strictEqual(entry.primary_resource.isAvailable, true);
      }
      if (entry.primary_resource && entry.primary_resource.playlistId) {
        assert.strictEqual(entry.primary_resource.verifiedPlaylist, true);
      }
    });
  });

  await check('Reconciled video & playlist counts match audit JSON', async () => {
    const vr = audit.video_reconciliation;
    assert.strictEqual(vr.total_primary_resources, 106);
    assert.strictEqual(vr.total_backup_resources, 106);
    assert.strictEqual(vr.total_resource_entries, 212);
    assert.strictEqual(vr.total_unique_video_ids, 95);
    assert.strictEqual(vr.total_verified_direct_videos, 95);
    assert.strictEqual(vr.total_unique_playlists, 3);
    assert.strictEqual(vr.total_verified_playlists, 3);
    assert.strictEqual(vr.total_unavailable_videos, 0);
    assert.strictEqual(audit.creator_only_without_verified_url.length, vr.total_creator_only_entries_without_url);
  });

  await check('Notes & progress isolation between Striver C++ (dsa) and Java (dsa_java)', async () => {
    await global.window.FocuslyCloud.saveLessonNote('dsa', 'a2z-81', 'C++ binary search note', 'completed');
    await global.window.FocuslyCloud.saveLessonNote('dsa_java', 'java-m04-r6', 'Java Arrays.binarySearch note', 'in_progress');
    const cppRecs = await DSA.ensureRecordsLoaded(true);
    const javaRecs = await DSA.ensureJavaRecordsLoaded(true);
    assert.strictEqual(cppRecs['a2z-81'].notes, 'C++ binary search note');
    assert.strictEqual(cppRecs['a2z-81'].status, 'completed');
    assert.strictEqual(javaRecs['java-m04-r6'].notes, 'Java Arrays.binarySearch note');
    assert.strictEqual(javaRecs['java-m04-r6'].status, 'in_progress');
    assert.strictEqual(cppRecs['java-m04-r6'], undefined);
    assert.strictEqual(javaRecs['a2z-81'], undefined);
  });

  await check('DSA.renderRoadmap, renderModule, and renderLearningRoom (C++ & Java) execute without ReferenceError', async () => {
    const container = makeMockEl();
    await DSA.renderRoadmap(container);
    assert(container.innerHTML.includes('Beginner Problems'), 'Roadmap did not render modules');
    assert(!container.innerHTML.includes('dsa-error'), `Roadmap rendered error: ${container.innerHTML}`);

    await DSA.renderModule(container, 'binary-search');
    assert(container.innerHTML.includes('Search X in sorted array'), 'Module did not render items');
    assert(!container.innerHTML.includes('dsa-attempt-btn'), 'Redundant Attempt button still in module UI');
    assert(!container.innerHTML.includes('dsa-java-pill'), 'Redundant Java pill still in module UI');
    assert(container.innerHTML.includes('dsa-room-btn'), 'Single Room entry button missing');
    assert(!container.innerHTML.includes('dsa-error'), `Module rendered error: ${container.innerHTML}`);

    await DSA.renderLearningRoom(container, 'a2z-81');
    assert(container.innerHTML.includes('Striver A2Z Content') && container.innerHTML.includes('Java Content'), 'Room tabs missing');
    assert(!container.innerHTML.includes('dsa-error'), `C++ room rendered error: ${container.innerHTML}`);

    await DSA.renderLearningRoom(container, 'a2z-17132?lang=java');
    assert(container.innerHTML.includes('Legacy Restored Resource'), 'Restored M1S1 lecture badge missing');
    assert(container.innerHTML.includes('Java Study Notes'), 'Java room did not render');
    assert(!container.innerHTML.includes('dsa-error'), `Java room rendered error: ${container.innerHTML}`);
  });

  await check('Module 20 ordering, corrected Java/Striver mappings, and strict segment bounds', async () => {
    const c = await DSA.loadCatalog();
    const m20Qs = c.items.filter(i => i.module_order === 20 && i.item_type === 'question').sort((a, b) => a.item_order - b.item_order);
    assert.deepStrictEqual(m20Qs.map(q => q.id), ['a2z-653', 'a2z-652', 'a2z-651']);

    const jc = await DSA.loadJavaCatalog();
    const j653 = jc.by_dsa_item_id['a2z-653'][0];
    assert.strictEqual(j653.id, 'java-m20-r1');
    assert.strictEqual(j653.mapping_status, 'EXACT_MATCH');
    assert.strictEqual(j653.primary_resource.videoId, 'YOmq-Jr3QIk');
    assert.strictEqual(j653.primary_resource.startSeconds, 0);
    assert.strictEqual(j653.primary_resource.endSeconds, 377);
    assert.strictEqual(j653.backup_resource, null);

    const j652 = jc.by_dsa_item_id['a2z-652'][0];
    assert.strictEqual(j652.primary_resource.videoId, '5gFC-ayyQMk');
    assert.strictEqual(j652.primary_resource.startSeconds, 0);
    assert.strictEqual(j652.primary_resource.endSeconds, 479);

    const j651 = jc.by_dsa_item_id['a2z-651'][0];
    assert.strictEqual(j651.id, 'java-m08-r8');
    assert.strictEqual(j651.primary_resource.videoId, 'lmSpZ0bjCyQ');
    assert.strictEqual(j651.primary_resource.startSeconds, 856);
    assert.strictEqual(j651.primary_resource.endSeconds, 1910);

    // Segment boundary enforcement
    assert.deepStrictEqual(DSA._enforceSegmentBounds(377, 0, 377), { action: 'complete', targetTime: 377 });
    assert.deepStrictEqual(DSA._enforceSegmentBounds(800, 856, 1910), { action: 'seek_start', targetTime: 856 });
    assert.deepStrictEqual(DSA._enforceSegmentBounds(1200, 856, 1910).action, 'ok');
    assert.deepStrictEqual(DSA._enforceSegmentBounds(1910, 856, 1910), { action: 'complete', targetTime: 1910 });
    assert.deepStrictEqual(DSA._enforceSegmentBounds(1950, 856, 1910), { action: 'complete', targetTime: 1910 });

    const m653 = c.items.find(i => i.id === 'a2z-653');
    assert.deepStrictEqual(m653.resources.platforms.map(p => p.platform), ['AlgoMaster']);

    // Module 17.6 GFG links
    assert.strictEqual(c.items.find(i => i.id === 'a2z-323').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/subset-sum-problem-1611555638/1');
    assert.strictEqual(c.items.find(i => i.id === 'a2z-322').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/rod-cutting0840/1');
    assert.strictEqual(c.items.find(i => i.id === 'a2z-315').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1');

    // Module 1 Learn the basics (12 verified items, including both Sum of Array Elements entries)
    const m1Expected = {
      'a2z-385': 'https://leetcode.com/problems/add-digits/',
      'a2z-342': 'https://www.geeksforgeeks.org/problems/reverse-an-array/1',
      'a2z-377': 'https://www.geeksforgeeks.org/problems/prime-number2314/1',
      'a2z-343': 'https://www.geeksforgeeks.org/problems/sum-all-array-elements/1',
      'a2z-346': 'https://oneby7.com/dsa/practice/sum-of-highest-and-lowest-frequency',
      'a2z-345': 'https://oneby7.com/dsa/practice/second-most-frequent-element',
      'a2z-340': 'https://www.geeksforgeeks.org/problems/check-if-an-array-is-sorted0701/1',
      'a2z-341': 'https://oneby7.com/dsa/practice/count-odd-numbers',
      'a2z-384': 'https://www.geeksforgeeks.org/problems/sum-all-array-elements/1',
      'a2z-373': 'https://www.geeksforgeeks.org/problems/lcm-of-two-numbers/1',
      'a2z-375': 'https://oneby7.com/dsa/practice/largest-digit',
      'a2z-368': 'https://oneby7.com/dsa/practice/count-odd-digits'
    };
    for (const [id, url] of Object.entries(m1Expected)) {
      const it = c.items.find(i => i.id === id);
      assert(it, 'Missing Module 1 item ' + id);
      assert.strictEqual(it.resources.platforms[0].url, url);
    }
    const container = makeMockEl();
    await DSA.renderModule(container, 'learn-the-basics');
    assert(container.innerHTML.includes('https://leetcode.com/problems/add-digits/'));
    assert(container.innerHTML.includes('https://oneby7.com/dsa/practice/second-most-frequent-element'));

    // Module 3 Arrays Pascal's Triangle II
    const m3p2 = c.items.find(i => i.id === 'a2z-812');
    assert.strictEqual(m3p2.official_source_url, 'https://takeuforward.org/practice/dsa/pascals-triangle-ii');
    assert.strictEqual(m3p2.resources.platforms.length, 3);
    assert.strictEqual(m3p2.resources.platforms[0].url, 'https://leetcode.com/problems/pascals-triangle-ii/');
    assert.strictEqual(m3p2.resources.platforms[1].url, 'https://www.interviewbit.com/problems/kth-row-of-pascals-triangle/');
    assert.strictEqual(m3p2.resources.platforms[2].url, 'https://www.geeksforgeeks.org/problems/pascal-triangle0652/1');
    assert.strictEqual(m3p2.resources.platforms[2].relation, 'closely_related_alternative');

    // Module 3 Arrays Pascal's Triangle III
    const m3p3 = c.items.find(i => i.id === 'a2z-32');
    assert.strictEqual(m3p3.official_source_url, 'https://takeuforward.org/practice/dsa/pascals-triangle-iii');
    assert.strictEqual(m3p3.resources.platforms.length, 4);
    assert.strictEqual(m3p3.resources.platforms[0].url, 'https://leetcode.com/problems/pascals-triangle/');
    assert.strictEqual(m3p3.resources.platforms[1].url, 'https://oneby7.com/dsa/practice/pascals-triangle');
    assert.strictEqual(m3p3.resources.platforms[2].url, 'https://www.interviewbit.com/problems/pascal-triangle/');
    assert.strictEqual(m3p3.resources.platforms[3].url, 'https://www.naukri.com/code360/problems/pascal-s-triangle_1089580');

    // Module 3 Arrays Intersection of Two Sorted Arrays
    const m3 = c.items.find(i => i.id === 'a2z-45');
    assert.strictEqual(m3.official_source_url, 'https://takeuforward.org/practice/dsa/intersection-of-two-sorted-arrays');
    assert.strictEqual(m3.resources.platforms.length, 2);
    assert.strictEqual(m3.resources.platforms[0].url, 'https://www.naukri.com/code360/problems/intersection-of-arrays_1082149');
    assert.strictEqual(m3.resources.platforms[1].url, 'https://www.geeksforgeeks.org/problems/intersection-of-two-sorted-array-1587115620/1');
    assert.strictEqual(m3.resources.platforms[1].relation, 'closely_related_alternative');
    await DSA.renderModule(container, 'arrays');
    assert(container.innerHTML.includes('dsa-plat-btn--code360') && container.innerHTML.includes('dsa-plat-btn--geeksforgeeks'));
    assert(container.innerHTML.includes('returns distinct common elements'));

    // Module 8 Linked List (8.1 & 8.2 selected 14 coding questions)
    const m8Expected = {
      'a2z-624': ['https://oneby7.com/dsa/practice/traversal-in-linked-list'],
      'a2z-354': ['https://oneby7.com/dsa/practice/delete-tail-of-linked-list'],
      'a2z-353': ['https://oneby7.com/dsa/practice/delete-kth-node-of-linked-list', 'https://www.geeksforgeeks.org/problems/delete-a-node-in-single-linked-list/1'],
      'a2z-351': ['https://oneby7.com/dsa/practice/delete-node-with-value-x-in-linked-list'],
      'a2z-358': ['https://oneby7.com/dsa/practice/insert-at-tail-of-linked-list'],
      'a2z-357': ['https://oneby7.com/dsa/practice/insert-at-position-k-in-linked-list'],
      'a2z-359': ['https://oneby7.com/dsa/practice/insert-before-value-x-in-linked-list'],
      'a2z-347': ['https://oneby7.com/dsa/practice/array-to-doubly-linked-list', 'https://www.geeksforgeeks.org/problems/create-a-doubly-linked-list-from-a-given-array/1'],
      'a2z-350': ['https://oneby7.com/dsa/practice/delete-tail-of-doubly-linked-list'],
      'a2z-349': ['https://oneby7.com/dsa/practice/delete-kth-node-of-doubly-linked-list', 'https://www.geeksforgeeks.org/problems/delete-node-in-doubly-linked-list/1'],
      'a2z-363': ['https://oneby7.com/dsa/practice/delete-given-node-in-doubly-linked-list'],
      'a2z-362': ['https://oneby7.com/dsa/practice/insert-before-tail-of-doubly-linked-list'],
      'a2z-360': ['https://oneby7.com/dsa/practice/insert-before-kth-node-of-doubly-linked-list'],
      'a2z-355': ['https://oneby7.com/dsa/practice/insert-before-given-node-in-doubly-linked-list']
    };
    for (const [id, urls] of Object.entries(m8Expected)) {
      const it = c.items.find(i => i.id === id);
      assert(it, 'Missing Module 8 item ' + id);
      assert.deepStrictEqual(it.resources.platforms.map(p => p.url), urls);
    }
    await DSA.renderModule(container, 'linked-list');
    assert(container.innerHTML.includes('https://oneby7.com/dsa/practice/insert-before-given-node-in-doubly-linked-list'));

    // Module 9 Bit Manipulation Set the Rightmost Unset Bit
    const m9 = c.items.find(i => i.id === 'a2z-19363');
    assert.strictEqual(m9.official_source_url, 'https://takeuforward.org/practice/dsa/set-the-rightmost-unset-bit');
    assert.strictEqual(m9.resources.platforms.length, 2);
    assert.strictEqual(m9.resources.platforms[0].url, 'https://www.naukri.com/code360/problems/set-the-rightmost-unset-bit_8160456');
    assert.strictEqual(m9.resources.platforms[1].url, 'https://www.devstackflow.com/dsa/bit-manipulation/problems/set-unset-the-rightmost-unset-bit/solve');
    await DSA.renderModule(container, 'bit-manipulation');
    assert(container.innerHTML.includes('dsa-plat-btn--code360') && container.innerHTML.includes('dsa-plat-btn--devstackflow'));
    assert(!container.innerHTML.includes('mergedcode.com'));

    // Module 14 BST Minimum and Maximum in BST
    const m14 = c.items.find(i => i.id === 'a2z-19365');
    assert.strictEqual(m14.official_source_url, 'https://takeuforward.org/practice/dsa/minimum-and-maximum-in-bst');
    assert.strictEqual(m14.resources.platforms.length, 2);
    assert.strictEqual(m14.resources.platforms[0].url, 'https://oneby7.com/dsa/practice/minimum-and-maximum-in-bst');
    assert.strictEqual(m14.resources.platforms[0].label, 'Minimum and Maximum in BST');
    assert.strictEqual(m14.resources.platforms[1].url, 'https://www.geeksforgeeks.org/problems/minimum-element-in-bst/1');
    assert.strictEqual(m14.resources.platforms[1].label, 'Minimum in BST');
    await DSA.renderModule(container, 'binary-search-trees');
    assert(container.innerHTML.includes('dsa-plat-btn--oneby7') && container.innerHTML.includes('Minimum and Maximum in BST'));
    assert(container.innerHTML.includes('dsa-plat-btn--geeksforgeeks') && container.innerHTML.includes('Minimum in BST'));
    assert(!container.innerHTML.includes('find-the-node-with-maximum-value-in-a-binary-search-tree'));

    // Module 15 Heap alternative platforms
    assert.strictEqual(c.items.find(i => i.id === 'a2z-19361').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/nearly-sorted-1587115620/1');
    assert.strictEqual(c.items.find(i => i.id === 'a2z-574').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/heap-sort/1');
    assert.strictEqual(c.items.find(i => i.id === 'a2z-575').resources.platforms[0].url, 'https://www.geeksforgeeks.org/problems/max-heap-implementation/1');
    assert.strictEqual(c.items.find(i => i.id === 'a2z-570').resources.platforms[0].url, 'https://www.naukri.com/code360/problems/build-min-heap_1171167');
    const m573 = c.items.find(i => i.id === 'a2z-573');
    assert.strictEqual(m573.resources.platforms[0].url, 'https://profound.academy/algorithms-data-structures/heapify-the-heap-FI4M5hUU9TO5mmALPP1j');
    assert.strictEqual(m573.resources.platforms[0].relation, 'closely_related_alternative');
    await DSA.renderModule(container, 'heaps');
    assert(container.innerHTML.includes('dsa-plat-btn--profound-academy') && container.innerHTML.includes('dsa-plat-btn--code360'));

    // Track separation: Striver A2Z (dsa-catalog.json) must not hold Java-only videos; Module 19 lives in Java catalog
    const javaCat = await DSA.loadJavaCatalog();
    const m19Videos = {
      'a2z-984': 'SSe8mZymGGY',
      'a2z-983': 'FB6wSdPjVGw',
      'a2z-982': '7LzragBjiDU',
      'a2z-2399': '_Rya-4PiHhU',
      'a2z-979': '_Rya-4PiHhU',
      'a2z-981': 'RtaBjJaD6-s',
      'a2z-977': 'xDlueq2XUEY',
      'a2z-980': 'Q4hCB2H7_pA',
      'a2z-978': 'fiC09B8Als4'
    };
    for (const [id, vid] of Object.entries(m19Videos)) {
      const it = c.items.find(i => i.id === id);
      assert(it, 'Missing Module 19 item ' + id);
      assert.strictEqual(it.resources.videos.length, 0, 'Striver A2Z slot must stay empty for ' + id);
      const jList = javaCat.by_dsa_item_id[id] || [];
      assert(jList.length >= 1, 'Missing Java entry for ' + id);
      assert(jList.some(e => e.primary_resource && e.primary_resource.videoId === vid), 'Missing Java video ' + vid + ' on ' + id);
    }
    await DSA.renderLearningRoom(container, 'a2z-984');
    assert(container.innerHTML.includes('NO EMBEDDED LECTURE AVAILABLE'));
    await DSA.renderLearningRoom(container, 'a2z-984?lang=java');
    assert(container.innerHTML.includes('Reverse every word in a string (Java)'));

    // Module 18 Tries independent One-Shot segments & verified Java alternatives
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1028'][0].primary_resource.startSeconds, 0);
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1028'][0].primary_resource.endSeconds, 3086);
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1026'][0].primary_resource.startSeconds, 4939);
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1026'][0].primary_resource.endSeconds, 6329);
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1023'][0].primary_resource.startSeconds, 6329);
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1023'][0].primary_resource.endSeconds, 8166);
    assert(!javaCat.by_dsa_item_id['a2z-1027'].some(e => e.primary_resource && e.primary_resource.videoId === 'm9zawMC6QAI'));
    assert(javaCat.by_dsa_item_id['a2z-1027'].some(e => e.primary_resource && e.primary_resource.videoId === 'AXjmTQ8LEoI'));
    assert(!javaCat.by_dsa_item_id['a2z-1027'].some(e => e.primary_resource && e.primary_resource.videoId === 'K5pcpkEMCN0'));
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-2390'][0].primary_resource.videoId, 'OHlbAUbY1iU');
    assert.strictEqual(javaCat.by_dsa_item_id['a2z-1024'][0].primary_resource.videoId, 'gVk59gUd4DU');
    assert(!javaCat.by_dsa_item_id['a2z-1025'] || javaCat.by_dsa_item_id['a2z-1025'].length === 0);
    // Zero Striver / take U forward entries anywhere in Java catalog
    assert(!javaCat.items.some(e => /striver|take\s*u\s*forward|raj\s*vikramaditya/i.test((e.primary_resource && e.primary_resource.creator) || '')));
    // Q8LhG9Pi5KM appears only on a2z-1025 in Striver A2Z catalog
    const q8Items = c.items.filter(i => (i.resources && i.resources.videos || []).some(v => v.video_id === 'Q8LhG9Pi5KM'));
    assert.deepStrictEqual(q8Items.map(i => i.id), ['a2z-1025']);
    await DSA.renderLearningRoom(container, 'a2z-1026?lang=java');
    assert(container.innerHTML.includes('01:22:19') && container.innerHTML.includes('01:45:29'));

    // Module 17 Dynamic Programming: all 52 questions have playable Java resources
    const m17Questions = c.items.filter(i => i.module_order === 17 && i.item_type === 'question');
    assert.strictEqual(m17Questions.length, 52);
    m17Questions.forEach(q => {
      const jList = javaCat.by_dsa_item_id[q.id] || [];
      assert(jList.some(e => (e.primary_resource && (e.primary_resource.videoId || e.primary_resource.playlistId)) || (e.backup_resource && e.backup_resource.videoId)), 'Missing Module 17 Java resource for ' + q.id);
    });
    await DSA.renderLearningRoom(container, 'a2z-287?lang=java');
    assert(container.innerHTML.includes('UUaMrNOvSqg'));

    // Module 16 Traversal Techniques GFG multi-link popover
    const m529 = c.items.find(i => i.id === 'a2z-529');
    assert.strictEqual(m529.resources.platforms[0].links.length, 2);
    await DSA.renderModule(container, 'graphs');
    assert(container.innerHTML.includes('BFS of Graph') && container.innerHTML.includes('DFS of Graph'), 'Missing GFG BFS/DFS popover labels');
    assert(container.innerHTML.includes('https://www.geeksforgeeks.org/problems/bfs-traversal-of-graph/0'));
    assert(container.innerHTML.includes('https://www.geeksforgeeks.org/problems/depth-first-traversal-for-a-graph/1'));
    await DSA.renderModule(container, 'maths');
    assert(container.innerHTML.includes('https://takeuforward.org/practice/dsa/print-all-primes-till-n'), 'Missing TUF link on a2z-653');
    assert(container.innerHTML.includes('https://algomaster.io/learn/dsa/print-primes-up-to-n'), 'Missing AlgoMaster link on a2z-653');
    assert(container.innerHTML.includes('title="Practice on AlgoMaster"'), 'Missing AlgoMaster tooltip');

    await DSA.renderLearningRoom(container, 'a2z-653?lang=java');
    assert(container.innerHTML.includes('Pepcoding'), 'Topic 1 missing Pepcoding video');
    assert(!container.innerHTML.includes('Love Babbar') && !container.innerHTML.includes('CodeHelp'), 'Old P2 resource still rendered on Topic 1');
    assert(!container.innerHTML.includes('dsa-error'));
  });

  console.log(`ALL ${passed} JAVA DSA BEHAVIORAL CHECKS PASSED`);
})();
