# Focusly — Visual Design System & Page-by-Page Rebuild Plan

> Status: **PROPOSAL — awaiting approval.** No application file has been changed for this
> overhaul yet. This document + `design-preview.html` are the approval artifacts.
> Filed under Phase 2 (Design Rebuild) of the master spec.

---

## 0. What this is (and is not)

This is a **ground-up visual redesign**, not a tweak pass. It defines new foundations
(canvas, colour, type, space, elevation, motion), a new component library, and a
screen-by-screen plan — while **preserving every working integration** (Three.js scene,
router, `FocuslyStore` persistence, Supabase sync + RLS, the AI proxy, gamification,
certificate). Rule 4/5/6 of your brief are treated as hard constraints.

Design references: **Aceternity UI** (spotlight, border-beam, aurora, meteors, tilt),
**Magic UI** (shine border, shimmer text, dock, animated beam), **Apple** (elevation,
hairline glass, restrained motion, generous negative space) and premium Awwwards sites
(editorial type contrast, cinematic scroll).

---

## 1. Design concept — “Aurora Ascent”

One metaphor, two worlds. The summit/mountain narrative stays, but the canvas becomes a
**cinematic aurora night** instead of a flat dark page, and the two tracks become two
distinct places you *travel to*:

| | **DSA with Java** | **Flutter** |
|---|---|---|
| Identity | **“The Engine Room”** — terminal lab | **“The Studio”** — craft workshop |
| Canvas tint | obsidian-indigo + blueprint grid + scanlines | midnight-plum + soft gradient mesh + organic blobs |
| Accents | electric indigo `#5B8CFF` · cyan `#22D3EE` · laser lime `#A3E635` | magenta `#FF6FB5` · amber `#FFB35C` · teal `#34D6C4` |
| Type feel | monospaced precision, code-line reveals | rounded, fluid, layered “widget” cards |
| Motion | typewriter / terminal boot, grid pulses | springy float, morphing blobs, confetti |
| Shared | the same mount, the same compass, the same gamification | |

The two identities are expressed through a single `data-track` switch (already present on
`<body>`), so switching feels like changing worlds without a page reload.

---

## 2. Foundations

### 2.1 Colour
Replaces the current `:root` palette. Keeps the midnight soul; adds an elevation ladder, a
true aurora gradient set, and semantic tracks.

```
Canvas        --bg-base #06070C   --bg-1 #0B0D15   --bg-2 #10131D   --bg-3 #161A26
Hairlines     --line     rgba(255,255,255,.08)    --line-2 rgba(255,255,255,.16)
Ink           --ink-1 #F5F6FA   --ink-2 #B9BCCB   --ink-3 #7E8397
Accents       --violet #A78BFA  --gold #F0B860   --teal #56E1D6   --danger #FF6B85
DSA           --dsa-1 #5B8CFF   --dsa-2 #22D3EE   --dsa-3 #A3E635
Flutter       --flt-1 #FF6FB5   --flt-2 #FFB35C   --flt-3 #34D6C4
Aurora mesh   3 layered radial gradients (violet/gold/teal) + grain overlay at 4% opacity
```
Rules: **no pure black, no pure white**; colour never the only signal (icon/label always
accompanies status); all text meets WCAG AA on its surface.

### 2.2 Typography
| Role | Font | Use |
|---|---|---|
| Display | **Bricolage Grotesque** *(alt: Space Grotesk)* | H1/H2, numerals-as-hero, track titles |
| Body | **Inter** | paragraphs, labels, buttons |
| Mono | **JetBrains Mono** | timestamps, XP, code, eyebrows |
| Editorial accent | **Instrument Serif** *italic* | pull quotes, section eyebrows |
| Wordmark | refined **Yellowtail** (or bespoke SVG) | brand only |

Fluid scale via `clamp()`: `--t-hero` down to `--t-caption`. Current Sora-only system is
replaced; the mismatch noted in the audit (styles.css comment vs. real tokens) is resolved.

### 2.3 Space, radius, elevation
- 4-pt base scale: `4 8 12 16 24 32 48 64 96`, container `--maxw 1280px`.
- Radius: `--r-sm 10px · --r-md 16px · --r-lg 22px · --r-xl 28px · --r-pill 999px`.
- Elevation ladder (replaces the single `--shadow-card`): `e1` resting → `e4` modal, each a
  soft multi-layer shadow **plus** a 1px top inner highlight (the Apple “lit edge”).

### 2.4 Motion
One motion language, `prefers-reduced-motion` honoured globally (existing behaviour kept).
```
durations  --d-1 140ms  --d-2 220ms  --d-3 360ms  --d-4 560ms
easings    --e-out cubic-bezier(.22,1,.36,1)  --e-spring cubic-bezier(.34,1.56,.64,1)
choreography  enter = fade + 12px rise, stagger 40ms; exit = fade + 8px drop (faster)
```
Signature effects (all class-driven, matching the existing `effects.js` hooks so JS stays thin):
cursor **spotlight**, **border beam** on hover, **aurora** hero backdrop, **meteors** on the
mountain, **shimmer** text on hero numerals, **3D tilt** on cards, **magnetic** buttons.

### 2.5 Iconography & imagery
Single stroke-icon set (1.5px, rounded) replacing emoji where emoji is decorative only;
emoji kept where it reads as content (badges). Real imagery only — the existing
`assets/intro/*` and `assets/bg/*` are reused; no placeholder images.

---

## 3. Component library (unified spec)

Every interactive element is rebuilt to one spec, in every state (rest / hover / focus /
active / disabled / loading), for both tracks.

- **Buttons** — `primary` (gradient + glow), `secondary` (hairline glass), `ghost`,
  `danger`, `icon`, `magnetic-link`. Sizes `sm/md/lg`. One shared focus ring. *Fixes the
  “inconsistent buttons” complaint.*
- **Cards** — `glass` (default), `outline`, `feature` (gradient border beam), `stat`,
  `phase`, `topic`. Shared padding, radius, hover lift + spotlight.
- **Navigation** — topbar with glass blur-on-scroll; track pills with an **animated
  indicator**; in-course tab rail with sliding underline; profile dock.
- **Modals** — one system: backdrop blur + scale/fade enter, focus trap, ESC + click-out,
  consistent header/body/footer. Registration, challenge, welcome all use it. *Fixes
  “inconsistent popups”.*
- **Inputs** — unified field: label, hairline border, focus glow, inline error, helper.
  Photo drop-zone redrawn.
- **Feedback** — toast (3 variants), inline notice, empty state, skeleton loader, progress
  (linear + radial XP ring).
- **Data viz** — XP radial ring, streak flame, badge grid, activity rail, roadmap progress
  spine.

---

## 4. Page-by-page plan

For each: **what changes**, **what is preserved**.

### 4.1 Intro (Phase 3)
- Rebuild as a **cinematic sequence**: aurora backdrop → wordmark assembles (masked
  reveal + shimmer) → motto carousel with editorial serif → “Skip” as a quiet glass pill.
- Add a first-load **preloader** (percentage ridge-line) that resolves into the hero.
- Keep: slide assets, credits fetch, `introSeen` logic, reduced-motion single-frame path.

### 4.2 Mountain / Home (Phase 5)
- **2.5D + 3D hybrid**: keep the procedural scene as the base, then layer **post-processing
  bloom + volumetric fog + depth-of-field**, a **parallax sky** (aurora + meteors),
  silhouette ridges for depth, and a **foreground grass/particle** layer.
- Avatar: higher-fidelity badge (portrait disc, status ring, name plate) — personalized,
  no stock photo (audit H1 already fixed).
- HUD: glass panels with live time-of-day, real moon phase, streak/XP chips redesigned.
- Keep: `scene3d.js` public API, stair path sampler, progress→height mapping, fallback path.

### 4.3 Registration (Phase 4)
- Multi-step in the unified modal: **identity → goals → photo → consent**, with an animated
  step rail, live avatar preview, drag-drop photo stage.
- **AI avatar personalization**: from the uploaded photo derive a stylised portrait disc +
  initials fallback + a “digital twin” card preview that becomes the 3D badge.
- Keep: validation rules, `processPhoto` downscale, `user` shape, consent gating.

### 4.4 Challenge selection (Phase 6)
- Full-screen “choose your world” moment: two **feature cards** with aurora/blueprint
  treatments, live progress from real data, magnetic CTA.
- Keep: goals-filtered cards, `challengeChosen`/`currentTrack` writes, `go(track)`.

### 4.5 Dashboard (Phase 1 of screens / Phase 12)
- **Two identities** via `data-track`: DSA dashboard = blueprint/terminal; Flutter = studio.
  Same information architecture (level ring, next action, streak, badges, activity).
- Keep: `roadmapStats`, `evaluate`, `nextRecommendedAction` — the display only.

### 4.6 Course shell + tabs (Phase 7/9)
- New tab rail with sliding indicator; panel transition (fade/slide) via View Transitions.
- **Roadmap**: phase spine with connected nodes, topic cards, locked-state designed.
- **A2Z sheet**: module accordions, per-question cards, difficulty chips, notes drawer.
- **Revision / Quizzes / Sprint / Lessons / Projects**: each gets a distinct, premium
  treatment but shared primitives.
- Keep: all render functions, progress writes, video embeds, timestamps.

### 4.7 Profile & Certificate (Phase 12/15)
- Profile: identity card, stats, data controls (export/import/reset/sync) as a clean
  settings surface.
- Certificate: keep the canvas renderer; restyle the surrounding preview, criteria list
  and download controls.

### 4.8 AI panel (Phase 13)
- Redesign the FAB + panel as a glass “console”: conversation, context chip, suggestions,
  honest status line. Keep the real `/api/ai` wiring and honest error states.

### 4.9 Global
- Topbar: glass with scroll-blur, track pills, animated timer.
- Toasts, modals, empty/loading/skeleton states, focus states — all unified.

---

## 5. Technical approach (non-destructive)

Because there is **no build step**, the redesign is layered so the app never breaks mid-way:

1. **Add** `design/tokens.css` and `design/ui.css`, linked **after** `styles.css`. Tokens
   override `:root`; `ui.css` restyles existing class names (`.btn`, `.card`, `.tabs`,
   `.modal`, …). Nothing is deleted up front, so the app stays fully functional during the
   migration.
2. Migrate screen by screen; when a screen is fully ported, its legacy rules in
   `styles.css` are removed and the two files are eventually folded into one clean
   `styles.css`.
3. **JS stays thin**: the new effects reuse the existing class hooks in `effects.js`
   (`.ac-spotlight`, `.ac-tilt`, `.ac-text-gen`) and add a small `design/motion.js` for
   reveal-on-scroll + page transitions. No backend, storage, Supabase or AI logic changes.
4. New markup classes are added where a screen needs new structure; existing IDs and data
   attributes that JS depends on are **preserved** so no handler breaks.
5. Every phase ends with a functional smoke test of the touched screen (buttons, popups,
   progress writes, video embeds) before moving on.

**Rollout order:** foundations → intro → mountain → registration → challenge → dashboard
(DSA) → course shell → DSA tabs → Flutter identity → remaining components → hardening
(Option 1).

---

## 6. Risks & mitigations

| Risk | Mitigation |
|---|---|
| 3D scene regression | enhance in place behind the existing API; keep fallback; test reduced-motion |
| Font/network weight | subset + `display=swap`; system fallback stack |
| Migration drift (two CSS files) | time-boxed per screen, fold into one file at the end |
| Markup changes breaking JS hooks | preserve ids/data-attrs; smoke-test per screen |
| Effect overload hurting perf | cap animations, pause off-screen, honour reduced-motion |

---

## 7. Approval checklist — decide these before I build

1. **Font direction** — (A) Bricolage Grotesque + Inter *[recommended]* · (B) Space Grotesk +
   Inter · (C) keep Sora + add Inter body.
2. **Track divergence** — how bold? (A) full “two worlds” incl. distinct dashboard layouts
   *[recommended]* · (B) shared layout, track accent colour only.
3. **3D scope** — (A) enhance existing scene with bloom/fog/parallax *[recommended, safest]* ·
   (B) rebuild the scene from scratch (higher risk, longer).
4. **Wordmark** — keep Yellowtail script, or move to a cleaner typographic mark.
5. **Light mode** — dark-only *[recommended]*, or invest in a light theme too.
6. **Preview** — review the live `design-preview.html` styleguide I built alongside this doc
   (open it in a browser) and confirm or redirect the direction.
