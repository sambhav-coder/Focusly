# Focusly — Internal Data & Module Contracts

This file defines the exact schemas every data module and runtime module must follow.
**Do not change these schemas without updating this file and all consumers.**

## Files

| File | Global(s) | Owner |
|---|---|---|
| `data/a2z.js` | `window.A2Z_SHEET` | generated (do not hand-edit) |
| `data/roadmap-dsa.js` | `window.FOCUSLY_ROADMAPS.dsa`, `window.FOCUSLY_CONCEPTS`, `window.A2Z_CONCEPT_MAP` | DSA roadmap |
| `data/roadmap-flutter.js` | `window.FOCUSLY_ROADMAPS.flutter`, `window.FLUTTER_LESSONS`, `window.FLUTTER_PROJECTS` | Flutter roadmap |
| `data/quizzes.js` | `window.FOCUSLY_QUIZZES` | quizzes |
| `data/gamification.js` | `window.FOCUSLY_GAMIFICATION` | core app |
| `data.js` | `FOCUSLY_DATA` (legacy 15-day sprint, kept) | core app |
| `scene3d.js` | `window.Focusly3D` | 3D |
| `app.js`, `views.js`, `ai.js`, `storage.js`, `certificate.js` | IIFE modules | core app |
| `styles.css` | design system | styles |

## 1. Roadmap schema (`window.FOCUSLY_ROADMAPS.dsa` / `.flutter`)

```js
window.FOCUSLY_ROADMAPS = window.FOCUSLY_ROADMAPS || {};
window.FOCUSLY_ROADMAPS.dsa = {
  id: 'dsa',                 // 'dsa' | 'flutter'
  title: 'Java DSA Roadmap',
  tagline: '…',              // one sentence
  phases: [
    {
      id: 'phase-1',         // unique, kebab-case, stable
      number: 1,             // 1-based sequence
      title: 'Java Foundations',
      summary: '2–3 sentence phase overview.',
      topics: [
        { id: 'p1-t1', title: 'Introduction to Java', blurb: '≤ 160 chars', conceptId: 'java-intro' }
      ]
    }
  ]
};
```

- `topics[].conceptId` MUST exist in `window.FOCUSLY_CONCEPTS`.
- Phases are strictly ordered; phase N requires phase N−1 completed (progress logic).

## 2. Concept registry (`window.FOCUSLY_CONCEPTS`)

```js
window.FOCUSLY_CONCEPTS = {
  'array-traversal': {
    id: 'array-traversal',
    name: 'Array Traversal & Basic Array Operations',
    summary: '2–3 sentences of original Focusly guidance (what it is, why it matters, what to notice).',
    video: {                       // null ONLY if no verified resource exists
      videoId: 'n60Dn0UsbEk',
      title: 'Introduction to Arrays and ArrayList in Java',
      creator: 'Kunal Kushwaha',
      platform: 'youtube',
      duration: '1 hr 46 min',
      verified: true               // must be true only after oEmbed verification
    },
    videoNote: ''                  // optional honesty note, e.g. 'No verified Java-specific video for this concept yet.'
  }
};
```

### Video verification rule
A video may only be listed with `verified: true` after checking:
`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=VIDEO_ID&format=json`
returns JSON with matching `author_name` and a sensible `title`. Any other video → `verified: false` or `video: null`.

### Verified Kunal Kushwaha videos (course playlist PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ, oEmbed-checked)
```
wn49bJOYAZM | Introduction to Programming - Types of Languages, Memory Management | 39 min
lhELGQAV4gg | Flow of Program - Flowcharts & Pseudocode | 27 min
4EP8YzcN0hQ | Introduction to Java - Architecture & Installation | 28 min
TAtrPoaJ7gc | First Java Program - Input/Output, Debugging and Datatypes | 1 hr 32 min
ldYLYRNaucM | Conditionals and Loops + Calculator Program | 1 hr 2 min
mA23x39DjbI | Switch Statements + Nested Case in Java | 26 min
vvanI8NRlSI | Functions / Methods in Java | 1 hr 30 min
n60Dn0UsbEk | Introduction to Arrays and ArrayList in Java | 1 hr 46 min
_HRA37X8N_Q | Linear Search Algorithm - Theory + Code + Questions | 1 hr 16 min
f6UU7V3szVw | Binary Search Algorithm - Theory + Code | 58 min
W9QJ8HaRvJQ | Binary Search Interview Questions - Google, Facebook, Amazon | 4 hr 2 min
enI_KyGLYPo | Binary Search in 2D Arrays | 59 min
F5MZyqRp_IM | Bubble Sort Algorithm - Theory + Code | 46 min
Nd4SCCIHFWk | Selection Sort Algorithm - Theory + Code | 19 min
By_5-RRqVeE | Insertion Sort Algorithm - Theory + Code | 31 min
JfinxytTYFQ | Cycle Sort - Amazon, Google, Microsoft Interview Questions | 1 hr 36 min
FOo820lJV1Y | Count Sort Algorithm - Theory + Code | 21 min
mLi6VQDqAOs | Radix Sort Algorithm - Theory + Code | 31 min
iKGAgWdgoRk | Merge Sort Using Recursion (Theory + Complexity + Code) | 50 min
Z8svOqamag8 | Quick Sort Using Recursion (Theory + Complexity + Code) | 42 min
zL1DPZ0Ovlo | Strings and StringBuilder in Java | 1 hr 27 min
YFZai3fPUQI | StringBuffer in Java | 36 min
lsOOs5J8ycw | Solve Any Pattern Question With This Trick! | 57 min
lmSpZ0bjCyQ | Maths for Data Structures & Algorithms | 1 hr 55 min
fzip9Aml6og | Bitwise Operators + Number Systems - Maths for DSA | 2 hr 17 min
mV3wrLBbuuE | Time and Space Complexity COMPLETE Tutorial - What is Big O? | 2 hr 28 min
M2uO2nMT0Bk | Introduction to Recursion - Learn In The Best Way | 1 hr 56 min
JxILxTwHukM | Recursion - Level 1 Questions (Theory + Code + Tips) | 1 hr 13 min
sTdiMLom00U | Recursion - Array Questions (Theory + Code + Tips) | 1 hr 18 min
gdifkIwCJyg | Recursion Subset, Subsequence, String Questions | 1 hr 24 min
gDGw0cvFXPQ | Recursion - Permutations (Theory + Code + Tips) | 25 min
zg5v2rlV1tM | Backtracking Introduction + Maze Problems - Theory + Code + Tips | 1 hr 28 min
nC1rbW2YSz0 | N-Queens, N-Knights, Sudoku Solver (LeetCode) - Backtracking Questions | 1 hr 19 min
58YbpRDc4yw | Linked List Tutorial - Singly + Doubly + Circular | 1 hr 56 min
70tx7KcMROc | Linked List Interview Questions - Google, Facebook, Amazon, Microsoft | 3 hr 8 min
rHQI4mrJ3cg | Stacks and Queues Complete Tutorial - Theory + Implementation + Types | 1 hr 30 min
S9LUYztYLu4 | Stacks and Queues Interview Questions - Google, Facebook, Amazon, Microsoft | 2 hr 24 min
4s1Tcvm00pA | Binary Trees Tutorial - Introduction + Traversals + Code | BST | 2 hr 52 min
9D-vP-jcc-Y | Binary Tree Questions for Technical Interviews | 5 hr 2 min
CVA85JuJEn0 | AVL Trees Tutorial | Self Balancing BST | 1 hr 6 min
guzgnCSafg4 | Kth Smallest Element in a BST - Google, Amazon, Facebook | 14 min
Qf-TDPr0nYw | Introduction to Heap Data Structure + Priority Queue + Heapsort | 1 hr 12 min
XLbvmMz8Fr8 | Introduction to HashMap & HashTable in Java | 1 hr 40 min
XLfgeaYHinM | Huffman Coding Greedy Algorithm | Text Compression | 49 min
swciWFPq3NE | Karp-Rabin String Matching Algorithm | 24 min
9ogGan-R1pc | OOP 7 | Collections Framework, Vector Class, Enums in Java | 27 min
```
Graphs / DP / Tries / Sliding Window / Greedy are NOT covered by Kunal's course — for those,
either use a Striver video that appears in `data/a2z.js` (the official sheet's own `video` field, e.g.
`https://www.youtube.com/watch?v=ZHyb-A2Mte4`) or set `video: null` with a `videoNote`.
Never invent a video ID.

## 3. A2Z concept map (`window.A2Z_CONCEPT_MAP`)

```js
window.A2Z_CONCEPT_MAP = {
  // key = section slug from A2Z_SHEET (preferred) or module slug
  'arrays': 'array-traversal',
  'two-pointer': 'two-pointers',
  // fallback for any slug not listed:
};
window.A2Z_CONCEPT_FALLBACK = '<conceptId>'; // e.g. 'problem-solving-patterns'
```
Every practice item resolves a concept: section slug → module slug → fallback.
Read `data/a2z.js` first to see the real slugs (`A2Z_SHEET.modules[].slug` and `.children[]`).

## 4. Flutter lessons (`window.FLUTTER_LESSONS`)

```js
[{
  id: 'fl-l01',
  phaseId: 'phase-2',
  module: 'Module 1 · Dart Foundations',   // grouping label
  topic: 'Dart SDK Setup & First Program',
  description: 'What you will understand after this segment.',
  videoId: 'CzRQ9mnmh44',
  startSec: 0,          // inclusive
  endSec: 6366,         // exclusive — video continues past it; the player tracks it
  durationLabel: '1h 46m',
  objectives: ['…'],    // 2–4 bullets
  practice: ['…']       // 1–3 short exercises
}]
```
`startSec`/`endSec` MUST align with the official chapter markers (see verified list below).
Boundaries may be any point inside the video as long as chips/labels only quote verified chapters.

### Verified chapters — Rivaan Ranawat, "The Complete Dart & Flutter Developer Course", videoId `CzRQ9mnmh44`, duration 20h47m
```
0 Course Overview | 136 What is Dart? | 232 Dart SDK | 417 Print Statement | 599 Operators
879 Comments | 1051 Variables | 4295 Control Flow | 5872 Exercise 1 | 6366 Loops
7849 Functions | 10013 Classes | 13270 Inheritance | 14398 implements keyword | 15013 Abstract Classes
15303 OOP in Dart | 15429 Polymorphism | 15652 Abstraction | 15792 Encapsulation | 15974 Mixins
16420 Class Modifiers | 16848 Lists | 19384 Sets | 19539 Maps | 21032 Enums
21783 Exception Handling | 22305 Futures | 24968 Streams | 26386 Creating Records | 26637 Patterns & Pattern Matching
27371 Extensions | 27745 Introduction to Flutter | 27755 Installing Flutter | 28319 Installing Android Studio
28727 Installing VS Code | 29081 Creating & Exploring The Flutter Project | 29907 Running Flutter App
30671 Writing First Flutter Code! | 31044 What are Widgets? | 31090 Text Widget | 32124 Types of Widgets
32242 What is State? | 32328 Stateless Widget | 33103 Material & Cupertino Design | 33231 MaterialApp
33465 Scaffold Widget | 33697 Center Widget | 33988 Widget Tree | 34149 Splitting & Extracting Widgets
34489 What is BuildContext? | 34805 Relative Importing | 34967 Breaking Down The Currency Converter App
35011 Column Widget | 35530 ColoredBox Widget | 35813 TextStyle | 36409 TextField Widget
38880 Why Build Function Should Contain NO Complex Tasks | 39192 Padding & Container Widget
40076 TextButton Widget | 40415 Flutter Lints | 41669 ElevatedButton Widget | 42266 AppBar Widget
42707 StatefulWidget | 44831 setState | 45679 CupertinoApp & iOS Styled Widgets | 46754 initState and dispose
46925 Recap & Widgets LifeCycle | 47393 Weather App Demo | 48408 GestureDetector & InkWell Widget
48862 Card Widget | 49535 ClipRRect Widget | 49621 Backdrop and ImageFilter Widget | 50294 Row Widget
50869 SingleChildScrollView Widget | 51907 Passing Arguments | 52502 http plugin in Flutter
52692 OpenMapWeather API | 53097 Handling Future in initState | 53285 Extracting Data from API
54082 Loading Indicator | 54415 FutureBuilder Widget | 55168 AsyncSnapshot | 56382 ListView.builder Widget
57023 Date Formatting using intl | 57935 Layout Principle In Flutter Explained
58257 Flutter Behind The Scenes, 3 Trees & BuildContext | 59535 Shop App Demo
59612 Shop App Project Setup (Fonts, Theme, ColorScheme) | 60743 Header (SafeArea Widget)
61166 Expanded Widget | 62056 Chip Widget | 63017 How Theming Works Behind the Scenes (InheritedWidget)
63520 Images and Dummy Data | 63912 Displaying Products List on Home Page (Image Widget)
65391 Designing Product Details Page (Spacer and Flex Widget) | 67053 Navigation & Routing
67700 How Navigator Works Behind The Scenes? (And State Management) | 68399 BottomNavigationBar Widget
68950 IndexedStack Widget | 69119 Designing Cart Page (ListTile Widget)
69758 State Management with Provider, SnackBar | 71480 Dialogs in Flutter
72018 Provider Extension Methods on BuildContext & Recap | 72595 Flutter Responsive UI (MediaQuery)
73995 InheritedWidget vs InheritedModel | 74103 Responsive UI in Flutter (LayoutBuilder Widget)
74521 MediaQuery vs LayoutBuilder | 74724 Challenge: Make Weather App Responsive
74813 Flutter Widgets Sizing Summary | 74862 Conclusion (verify before use)
```

### Verified chapters — Rivaan Ranawat, "Flutter Riverpod 2 Tutorial for Beginners", videoId `pwflXIA-6YQ`, duration 1h54m
```
0 Introduction | 16 Why should we use Riverpod? | 52 Getting Started with Riverpod | 81 ProviderScope
187 Provider | 415 Reading Providers using ConsumerWidget | 557 Reading Providers using Consumer
646 ConsumerWidget vs Consumer | 821 ref.watch vs ref.read | 958 StatefulConsumerWidget
1100 StateProvider | 1525 StateNotifier & StateNotifierProvider | 2621 Select Property
2867 ChangeNotifier & ChangeNotifierProvider | 3221 FutureProvider | 3563 AsyncValue
4048 ProviderRef | 4432 StreamProvider | 4730 Modifiers | 4755 .family | 5171 .autoDispose
5382 Recap of all Providers | 5514 Ref | 5634 Useful Methods on ProviderRef | 5838 ProviderObserver
6144 Limitations of Riverpod | 6247 Flutter Riverpod Snippets (VS Code Extension)
6325 Riverpod Generator + Annotation | 6775 Limitations of Riverpod Generator | 6862 Conclusion
```

## 5. Flutter projects (`window.FLUTTER_PROJECTS`)

```js
[{
  id: 'proj-1', number: 1, title: 'Profile Card Application', phaseId: 'phase-3',
  description, build, why, prerequisites: ['p3-t4', …],   // topic ids from FOCUSLY_ROADMAPS.flutter
  requirements: ['…'], plan: ['step 1', …], expectedUi: '…',
  features: ['…'], technologies: ['…'], checklist: ['…'],
  finalChallenge: '…', improvements: ['…']
}]
```
All 8 projects from the master prompt, in order, each gated on prerequisites actually taught earlier.

## 6. Quizzes (`window.FOCUSLY_QUIZZES`)

```js
window.FOCUSLY_QUIZZES = {
  dsa: [{
    id: 'dsa-q-arrays-1',
    title: 'Arrays · Foundations',
    phaseId: 'phase-3',            // or conceptId
    conceptId: 'array-traversal',
    questions: [{
      id: 'dsa-q-arrays-1-1',
      type: 'mcq',                 // 'mcq' | 'output' | 'complexity' | 'concept' | 'code'
      prompt: '…',
      options: ['A', 'B', 'C', 'D'],
      answer: 1,                   // 0-based index
      explanation: '…'             // shown after submission
    }]
  }],
  flutter: [ … ]
};
```
Only test concepts already taught in the corresponding roadmap phase. 6–10 questions per quiz,
4 options each, one correct answer, explanation mandatory.

## 7. Scene3D module API (`window.Focusly3D`)

```js
window.Focusly3D = {
  init(canvas, opts) // opts: { user:{name, avatarDataUrl, goals}, progress:0..1,
                     //         reducedMotion:bool, onWebGLFallback:fn, onIntroClimbDone:fn }
                     // returns true if WebGL scene created, false otherwise
  setProgress(p)                 // 0..1 mountain progress (smoothed internally)
  setAvatarState(s)              // 'idle' | 'walk' | 'climb' | 'celebrate' | 'rest'
  playIntroClimb(onDone)         // avatar climbs exactly 2 stairs → cinematic camera focus → onDone()
  getEnvironmentInfo()           // { timeOfDay:'morning'|'afternoon'|'evening'|'night', moonPhase:0..1, moonName:'…' }
  destroy()                      // cancel RAF, dispose geometries/materials/textures/renderer, remove listeners
};
```
Rules: uses global `THREE` (three@0.160 from CDN); must dispose all GPU resources on destroy;
must cap pixel ratio at 2 (1.5 on mobile); must pause rendering when `document.hidden`;
must honour `reducedMotion` (skip intro camera moves, static sky); must update time-of-day when the
period changes (checked each minute); moon phase from real synodic calculation (no random textures).

## 8. Storage (`storage.js`)

```js
window.FocuslyStore = {
  getState(), save(), reset(),
  update(fn),                  // mutate + persist
  exportJSON(), importJSON(str)
};
```
State is versioned under `localStorage['focusly_v3']` and migrated from `focusly_sambhav_v2`.
Progress and notes save locally first. After the learner connects a Supabase email account,
`cloud.js` syncs profile and progress rows to `focusly_profiles` with RLS. See
[`supabase.sql`](supabase.sql) for the table and owner-only policies.
