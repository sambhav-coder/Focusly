# Focusly

**Train Your Mind. Conquer Your Goals.**

Focusly is a cinematic, gamified learning platform for two tracks:

- **DSA with Java** — a 19-phase roadmap, the complete official **Striver A2Z sheet (511 entries: 453 practice · 42 learning · 16 contests)**, topic quizzes, and the original 15-day sprint.
- **Flutter Development** — a 7-phase Dart/Flutter roadmap, **29 timestamped lessons** carved from two verified video courses, and **8 build projects**.

Everything runs as a static site (vanilla JS + Three.js from a CDN, no build step) with optional Vercel serverless functions for AI and public Supabase configuration.

---

## Quick start

```bash
python -m http.server 8080
# open http://localhost:8080
```

or double-click `start-focusly.bat` on Windows.

> `api/` functions only run on a host that supports them (Vercel). Locally the app
> falls back gracefully: the assistant explains that it is not configured, and
> progress stays in `localStorage`.

---

## Architecture

```
index.html          shell: cinematic intro, topbar, AI panel, script order
styles.css          design system (midnight / violet / gold, glass surfaces)
app.js              boot: intro → AIMERS registration → welcome → mountain →
                    first challenge → router, timer, zen mode, topbar
views.js            Dashboard · Course (roadmap / sheet / lessons / projects /
                    quizzes / sprint) · Profile · Certificate
ai.js               "Ask Focusly AI" client panel (no keys in the browser)
storage.js          FocuslyStore — versioned localStorage + authenticated Supabase sync
cloud.js            Supabase email-link auth and RLS-protected profile sync
certificate.js      canvas renderer + PNG / hand-written PDF / print
scene3d.js          window.Focusly3D — time- and moon-aware 3D mountain
data.js             legacy 15-day sprint (kept intact)
data/a2z.js         generated full Striver A2Z sheet — do not hand-edit
data/roadmap-dsa.js FOCUSLY_ROADMAPS.dsa · FOCUSLY_CONCEPTS · A2Z_CONCEPT_MAP
data/roadmap-flutter.js  FOCUSLY_ROADMAPS.flutter · FLUTTER_LESSONS · FLUTTER_PROJECTS
data/quizzes.js     FOCUSLY_QUIZZES { dsa: [], flutter: [] }
data/gamification.js  checkpoints, badges, XP, completion criteria, stats
api/ai.js           server-side AI proxy (key never reaches the client)
api/config.js       publishes only Supabase URL and anon/publishable key
docs/DATA-CONTRACT.md  the authoritative schema for every module above
assets/intro/       licensed opening imagery + credits.json
```

`docs/DATA-CONTRACT.md` is the source of truth. **Do not change a schema there
without updating every consumer.**

---

## Content honesty rules

Focusly ships only what could be verified. Concretely:

- **Every YouTube ID** used by the roadmaps and the 15-day sprint was checked against
  `https://www.youtube.com/oembed?url=…&format=json`. Two wrong IDs from the original
  build were found and corrected (Kunal's *Insertion Sort*, Rivaan's *Riverpod*).
- **Every Flutter lesson segment** starts and ends on an official chapter marker of the
  source video. The chapter lists live in `docs/DATA-CONTRACT.md`.
- **The A2Z sheet** was extracted from takeuforward.org's own page payload — all 511 rows
  are official entries with their official titles. Practice rows link to the official
  LeetCode problem where the sheet provides one (289 rows), otherwise to the official
  takeUforward explanation page; one row has no verified link and says so in the UI.
- **Kunal Kushwaha's 69-video playlist** was harvested with titles, IDs and durations
  (`data/kunal-videos.json`) before any concept was mapped to it.
- Concepts with no verified Java-specific video get `video: null` **and** a `videoNote`
  explaining that — never an invented ID.
- Flutter projects and lessons are labelled by their real verification status; anything
  not independently verified is marked `unverified` in the UI.
- The certificate states plainly that it is **not an accredited qualification**.

If a resource cannot be verified, Focusly shows the gap instead of filling it.

---

## Persistence and Supabase setup

| Layer | Where | Notes |
|---|---|---|
| Primary | `localStorage['focusly_v3']` | versioned; migrates from `focusly_sambhav_v2` |
| Export / import | Profile → *Export JSON* / *Import JSON* | full state, human-readable |
| Optional cloud sync | `focusly_profiles` | Supabase Auth email link + Postgres row-level security |

**Honest limits, stated in the UI too:**

- Local progress and lesson notes remain available without a cloud connection.
- Cloud sync uses a verified Supabase email magic link. Postgres RLS restricts each row to
  its matching `auth.uid()`; the app never receives or uses a service-role key.
- Cloud sync automatically follows local changes after the user connects. The Profile
  screen shows the current storage mode.
- Profile photos are resized in the browser before being included with the profile data.

To enable Supabase on Vercel:

1. Create a Supabase project and run [`docs/supabase.sql`](docs/supabase.sql) in its SQL Editor.
2. Enable email authentication and add the deployed Focusly URL to Supabase Auth's redirect URL allowlist.
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`) to the Vercel project environment, then redeploy.
4. In Focusly, open Profile → **Try cloud sync**, then use the secure link sent to the registered e-mail.

The public anon/publishable key is safe to expose when RLS is enabled. Never add the Supabase service-role key to this repository or browser config.

---

## Environment variables (Vercel)

Nothing is required to run the site. Add these to enable the optional features:

| Variable | Enables |
|---|---|
| `OPENAI_API_KEY` **or** `GEMINI_API_KEY` | Ask Focusly AI (`/api/ai`) |
| `AI_MODEL` | optional model override (`gpt-4o-mini`, `gemini-1.5-flash`, …) |
| `AI_RATE_LIMIT_PER_MIN` | default `20` per IP per minute |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY` | Public key used with Supabase Auth and RLS |

Without any AI key, `/api/ai` returns `503` with a plain explanation and **never invents
a reply**. Without Supabase configuration, Focusly keeps saving locally and reports that cloud sync is not configured.

No key ever ships to the browser — the proxy lives in `api/ai.js`.

---

## Gamification

- **XP** is awarded per real action (topic 10 · concept 5 · lesson 15 · solved problem 20 ·
  passed quiz 30 · shipped project 50 · completed sprint day 25 · focus block 10).
- **8 checkpoints** and **11 badges** are evaluated after every state change; newly earned
  ones are announced in a toast.
- **Streaks** are derived from real activity dates, not timers.
- **Certificate gating**: a certificate can only be *issued* when every criterion for that
  track is met — DSA: 80 % of topics, 70 % of sheet problems, 3 quizzes at ≥ 70 %.
  Flutter: 80 % of topics, 80 % of lessons, 6 of 8 projects, 3 quizzes at ≥ 70 %.
  Until then the preview is stamped **PREVIEW ONLY** and downloads are disabled.

---

## Accessibility & performance

- `prefers-reduced-motion` shortens the intro, stops cross-fades and is honoured by the 3D
  scene (no camera moves, static sky, snapped progress).
- Semantic landmarks, `role="tablist"`/`tabpanel`, `role="progressbar"`, live regions for
  toasts and quiz feedback, visible `:focus-visible` rings, skip link, `.sr-only` labels on
  every checkbox.
- Keyboard: `Esc` exits Zen → closes the assistant → closes a dismissable modal.
  `Ctrl/Cmd + Enter` sends an AI message. Focus is restored after a view re-render.
- 3D: lazy init only on the mountain view, pixel ratio capped at 2 (1.5 on mobile),
  `visibilitychange` pauses the render loop, `destroy()` cancels RAF and disposes every
  geometry/material/texture, and a 2D fallback banner appears when WebGL is unavailable.
- Intro imagery is local (Wikimedia Commons, licensed), resized to ≤ 1600 px, ~1.5 MB total.

---

## Testing

```bash
# syntax
node --check app.js views.js ai.js storage.js certificate.js scene3d.js \
             data/*.js api/*.js

# serve and click through: intro → registration (all 4 fields) → welcome →
# mountain climb → challenge → dashboard → each course tab → quizzes →
# certificate criteria → profile export/import → AI panel (graceful failure)
python -m http.server 8080
```

Manual checklist lives in the PR description; the browser console must stay free of
errors on every route.

---

## Deploy

Push to `main` — Vercel picks up `index.html` and the `api/` functions automatically.
No build step, no dependencies to install.

Live: https://focusly-aim.vercel.app/

---

## Credits

- **Kunal Kushwaha** — Java DSA course (YouTube).
- **Striver / takeUforward** — the A2Z DSA sheet.
- **Rivaan Ranawat** — The Complete Dart & Flutter Developer Course, and the Riverpod 2 tutorial.
- Opening imagery from Wikimedia Commons, licensed under the terms recorded in
  `assets/intro/credits.json`.
- Three.js r160 (CDN), Google Fonts (Yellowtail, Fraunces, Manrope, JetBrains Mono).
