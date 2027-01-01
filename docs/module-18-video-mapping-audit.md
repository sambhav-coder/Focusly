# Module 18 — Video Mapping Audit & Striver/Java Separation

Audit date: `2027-01-01`

## 1. Root Cause

1. **Striver / take U forward videos added to Java DSA (`data/dsa-java-catalog.json`):**
   - `java-m18-r3` (`a2z-1027` — *Trie Implementation and Advanced Operations*) used `take U forward` (`K5pcpkEMCN0`, *L2. Implement Trie-2 | INSERT | countWordsEqualTo() | countWordsStartingWith() | C++ | Java*).
   - `java-m18-r9` (`a2z-1025` — *Maximum Xor with an element from an array*) used `take U forward` (`Q8LhG9Pi5KM`, *L7. Maximum XOR With an Element From Array | Queries | C++ | Java*), duplicating the last Striver Module 18 video from Striver A2Z into Java DSA.
2. **Missing creator guard in `dsa.js` (`renderJavaLearningRoom`):**
   - `classifyJavaResourceState` did not exclude Striver / `take U forward` resources when rendering the **Java Content** tab.

## 2. Corrections Applied

- Removed `java-m18-r3` (`K5pcpkEMCN0`) and `java-m18-r9` (`Q8LhG9Pi5KM`) from `data/dsa-java-catalog.json` (`items` and `by_dsa_item_id`).
- Preserved all valid Java videos and verified timestamps in Module 18:
  - `a2z-2390` → EDUCATA (`OHlbAUbY1iU`, `00:00:00 – 00:15:41`)
  - `a2z-1028` → Apna College (`m9zawMC6QAI`, `00:00:00 – 00:51:26`)
  - `a2z-1027` → Tushar Roy (`AXjmTQ8LEoI`)
  - `a2z-1026` → Apna College (`m9zawMC6QAI`, `01:22:19 – 01:45:29`)
  - `a2z-1023` → Apna College (`m9zawMC6QAI`, `01:45:29 – 02:16:06`)
  - `a2z-1024` → ShashCode (`gVk59gUd4DU`, `00:00:00 – 00:26:02`)
  - `a2z-1025` → No Striver duplicate in Java DSA; `Q8LhG9Pi5KM` remains exclusively in Striver A2Z (`data/dsa-catalog.json`).
- Confirmed `Q8LhG9Pi5KM` appears only once in `data/dsa-catalog.json` (`a2z-1025`) and once in `data/a2z.js`.
- Added a creator-isolation guard in `dsa.js` (`classifyJavaResourceState`) so Striver / `take U forward` videos never play in the **Java Content** tab.

## 3. Files Modified

- `data/dsa-java-catalog.json`
- `dsa.js`
- `verify_java_dsa.js`
- `docs/module-18-video-mapping-audit.md`

## 4. Verification Results

- `node --check dsa.js` — passed
- `node verify_java_dsa.js` — 6/6 checks passed
- `node verify_auth_flows.js` — 5/5 checks passed
- `node verify_exam_system.js` — 6/6 checks passed
- `node verify_master_upgrade.js` — 6/6 checks passed
- `node verify_final_master.js` — 5/5 checks passed
