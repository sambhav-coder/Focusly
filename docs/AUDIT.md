# Focusly — Phase 1 Project Audit

Scope: full static-app audit of the Focusly website (`c:\Users\ry526\Downloads\FOCUSLY`).
Method: direct source inspection of every runtime module, the two authoritative docs
(`docs/DATA-CONTRACT.md`, `docs/supabase.sql`) and the asset tree. No issue below is
listed unless it was read in the source. Fixes marked **[FIXED]** were applied during
this pass; everything else is reported as-is.

---

## 1. Executive summary

The codebase is **not** a set of disconnected screens. It is a coherent, no-build vanilla-JS
app with genuine Three.js 3D, an in-memory hash-less router, a versioned persistence layer
(`localStorage['focusly_v3']`), optional Supabase cloud sync with Row Level Security, and a
server-side AI proxy that refuses to fabricate answers. Most of the spec's complaints traced
back to **one wiring defect** that silently rejected the entire course section.

Two root-cause defects plus one personalization defect were confirmed and fixed. No
placeholder links (`href="#"`), no TODO stubs and no fabricated video IDs were found.

---

## 2. Issue register

### Critical

| ID | Issue | Location | Status |
|----|-------|----------|--------|
| C1 | Course navigation was dead. `views.js` emitted route name `'course'`, but the router allow-list in `app.js` is `['home','dashboard','dsa','flutter','certificate','profile']`, so `'course'` was silently coerced to `'dashboard'`. Every course tab (Roadmap / A2Z Sheet / Revision / Quizzes / Sprint / Lessons / Projects) and the DSA↔Flutter switcher bounced the user back to the dashboard. This is the direct cause of "roadmaps contain elements that cannot be opened" and "the Striver A2Z section is not a working experience". | `views.js` course click handler → `app.js go()` | **[FIXED]** emit the validated `track` (`dsa`/`flutter`) instead of `'course'` |

### High

| ID | Issue | Location | Status |
|----|-------|----------|--------|
| H1 | 3D avatar was **not personalized**: with no uploaded photo the robot badge fell back to a hardcoded stock image `assets/sambhav-avatar.jpg` (a stranger's photo), instead of the learner's initials. | `scene3d.js` avatar badge loader | **[FIXED]** use the real photo when present, otherwise draw the learner's initials |
| H2 | Course tab selection was read but **never persisted**: `FV.course` reads `s.ui.trackTab[track]`, but nothing ever wrote `trackTab`, so the chosen tab reset to Roadmap on every visit. | `views.js` course click handler | **[FIXED]** persist the chosen tab to `s.ui.trackTab` on click |

### Medium

| ID | Issue | Location |
|----|-------|----------|
| M1 | `#timer-mode` is referenced in `app.js` (`modeBtn`, `paintTimer`) and styled in `styles.css` (including mobile hide rules), but **no such element exists in `index.html`**. The 25/50/15-minute mode cycling is unreachable dead code. Start/pause/reset work; only the mode control is missing. |
| M2 | The router allow-list in `app.js go()` is the single source of navigation truth. Any view that emits a route name outside that list is silently redirected to the dashboard (the root architectural fragility that caused C1). A shared route registry between `views.js` and `app.js` would prevent recurrence. |
| M3 | Leftover branding personalization: `data.js` header comment reads "Curriculum & Roadmap Data for Sambhav". Cosmetic, but inconsistent with a multi-user product. |

### Low

| ID | Issue | Location |
|----|-------|----------|
| L1 | Redundant no-op ternary: `go(r === 'dsa' \|\| r === 'flutter' ? r : r, {})` always passes `r`. |
| L2 | Flutter lesson `startSec`/`endSec` values are hand-curated and documented as chapter-verified in `docs/DATA-CONTRACT.md`, but were not re-verified against live chapter markers in this pass. Video IDs and the embed URL construction (`youtube-nocookie.com/embed/<id>?start=&end=`) are correct; only the timestamp values need runtime confirmation. |
| L3 | `styles.css` header comment cites fonts (Fraunces/Manrope) that do not match the actual `--font-body`/`--font-display` (Sora). Documentation drift only. |

---

## 3. Verified as genuinely working (honesty check)

These were inspected and are real, not decorative:

- **Persistence & migration** — `storage.js` keeps a versioned state object, migrates the
  legacy `focusly_sambhav_v2` key, and exposes `recordActivity`. Progress writes in
  `views.js` (`commit`, `award`, topic/lesson/project/quiz/sprint handlers) all mutate the
  store and call `saveNow()` — progress is tied to real activity, not cosmetic.
- **Gamification** — `data/gamification.js` defines XP weights, 8 checkpoints, 11 badges,
  completion criteria and `evaluate`, consumed by `commit()`.
- **Cloud sync** — `cloud.js` + `api/config.js` publish only the anon/publishable key;
  `docs/supabase.sql` enables RLS with owner-only policies keyed on `auth.uid()`.
- **AI** — `api/ai.js` is a real server-side proxy that returns an honest error when no key
  is configured and whose system prompt forbids fabricating IDs/timestamps/links. `ai.js`
  surfaces honest failure states (429/400/503/402).
- **Intro** — `app.js playIntro` drives real slides (all six `assets/intro/*.jpg` exist),
  a typed wordmark, rotating mottos and a fetched credits list, and honours reduced motion.
- **3D** — `scene3d.js` is a substantive procedural scene (terrain, forest, instanced
  boulders, spiral staircase, trails, real moon phase, avatar + label, summit plaque) with
  resource disposal and a `prefers-reduced-motion` path.
- **No dead links** — no `href="#"`, `javascript:void`, "coming soon" or TODO stubs anywhere.

---

## 4. Feature dependency map

```
Registration (name, email, ≥1 goal, photo, consent)   app.js showRegistration / processPhoto
        │
        ├─► User identity + photoDataUrl ──► 3D avatar badge + name label      scene3d.js
        │
        ├─► user.goals ──► Challenge selection (only chosen tracks shown)       app.js showChallenge
        │                        │
        │                        └─► sets ui.challengeChosen + ui.currentTrack
        │
        ├─► Dashboard (twin tracks, XP, streak, next action)                    views.js dashboard
        │
        └─► Course(track) ──► [Roadmap | A2Z Sheet | Revision | Quizzes | Sprint | Lessons | Projects]
                                 │            │            │          │        │         │          │
                                 │            │            │          │        │         │          └─ Flutter project prereqs → topics
                                 │            │            │          │        │         └─ Rivaan lessons (videoId + start/end)
                                 │            │            │          │        └─ 15-day sprint (Kunal videoId + timeline)
                                 │            │            │          └─ quizzes → progress.quizzes
                                 │            │            └─ revision (weak flags from progress)
                                 │            └─ A2Z sheet (511 items) → progress.questions
                                 └─ roadmap topics → progress.topics (gate later phases/projects)

All of the above write to FocuslyStore ──► gamification.evaluate() ──► XP / badges / checkpoints
                                                      │
                                                      └─► Certificate (gated by completion criteria)  certificate.js
                                                                            │
FocuslyStore ──► localStorage['focusly_v3']  (always)
             └─► Supabase focusly_profiles (RLS, when authenticated)   cloud.js + docs/supabase.sql

Cross-cutting: FocuslyAI context follows the active route/track/tab; FocuslyBackgrounds
cross-fades per collection; FocuslyEffects adds spotlight/tilt/reveal (reduced-motion aware).
```

**Dependency to respect:** registration must run before the 3D mountain or any course view
(guarded in `boot()`); `user.goals` gates which challenges and tracks are visible; the
certificate is only produced when `gamification` completion criteria are met.

---

## 5. Recommended next phases

1. **M2** — introduce a shared route registry so C1 cannot recur, then re-test the whole
   course navigation matrix (both tracks × all seven tabs).
2. **M1** — either surface the `#timer-mode` control in `index.html` or remove the dead
   handler/CSS so there is one source of truth.
3. **L2** — runtime-verify Flutter and DSA video timestamps against live chapter markers.
4. Design-review phases (intro polish, 3D mountain realism, button/popup consistency) are
   judgement-based and should be scoped with the owner before large visual changes.
