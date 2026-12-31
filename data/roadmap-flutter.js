window.FOCUSLY_ROADMAPS = window.FOCUSLY_ROADMAPS || {};

window.FOCUSLY_ROADMAPS.flutter = {
  id: 'flutter',
  title: 'Dart + Flutter Developer Roadmap',
  tagline: 'From your first Dart variable to a signed store release, one phase at a time.',
  phases: [
    {
      id: 'phase-1',
      number: 1,
      title: 'Development Setup',
      summary: 'Install the toolchain and learn how a Flutter project is born, run and reloaded. Every later phase assumes you can create a project, launch it on an emulator and see changes instantly.',
      topics: [
        { id: 'p1-t1', title: 'Flutter and Dart: The Big Picture', blurb: 'See how Flutter compiles Dart to native code and why one codebase can ship to iOS, Android, web and desktop.', conceptId: 'flutter-overview' },
        { id: 'p1-t2', title: 'Installing the Flutter SDK', blurb: 'Download the Flutter SDK, run flutter doctor and clear every reported problem before writing code.', conceptId: 'flutter-sdk-setup' },
        { id: 'p1-t3', title: 'IDE Setup: VS Code and Android Studio', blurb: 'Install the Flutter and Dart extensions for completion, debugging, refactoring and device tooling.', conceptId: 'ide-tooling' },
        { id: 'p1-t4', title: 'Creating and Exploring a Project', blurb: 'Learn what every folder in a new project does, from lib and test to pubspec.yaml and platform shells.', conceptId: 'flutter-project-structure' },
        { id: 'p1-t5', title: 'Running on Emulators and Devices', blurb: 'Launch apps on emulators and physical devices, read logs in the debug console and use breakpoints.', conceptId: 'flutter-run-debug' },
        { id: 'p1-t6', title: 'pubspec.yaml and Packages', blurb: 'Declare dependencies, assets and fonts in pubspec.yaml, then fetch packages from pub.dev safely.', conceptId: 'pubspec-packages' },
        { id: 'p1-t7', title: 'Hot Reload and the Dev Workflow', blurb: 'Use hot reload to see changes instantly, know when hot restart is needed and keep the widget tree in sync.', conceptId: 'hot-reload-workflow' }
      ]
    },
    {
      id: 'phase-2',
      number: 2,
      title: 'Dart Fundamentals',
      summary: 'Build the language foundation Flutter apps are written in. You move from variables and control flow into collections, null safety, object oriented design, exceptions and asynchronous code, finishing with records, patterns and JSON.',
      topics: [
        { id: 'p2-t1', title: 'Variables and Data Types', blurb: 'Declare values with var, final and const, and pick the right built-in type for numbers, strings, booleans and dynamic data.', conceptId: 'dart-variables' },
        { id: 'p2-t2', title: 'Operators and Expressions', blurb: 'Combine values with arithmetic, comparison, logical and null-aware operators to build clear, correct expressions.', conceptId: 'dart-operators' },
        { id: 'p2-t3', title: 'Control Flow: if, else and switch', blurb: 'Branch with if, else if and switch statements, including Dart 3 pattern-based switch cases.', conceptId: 'dart-control-flow' },
        { id: 'p2-t4', title: 'Loops and Iterables', blurb: 'Repeat work with for, while and do-while, then transform collections with map, where and reduce.', conceptId: 'dart-loops' },
        { id: 'p2-t5', title: 'Functions and Parameters', blurb: 'Write reusable functions with positional, named, optional and required parameters plus concise arrow syntax.', conceptId: 'dart-functions' },
        { id: 'p2-t6', title: 'Lists and Sets', blurb: 'Store ordered and unique data with List and Set, and master adding, removing, sorting and querying items.', conceptId: 'dart-lists-sets' },
        { id: 'p2-t7', title: 'Maps and Enums', blurb: 'Model lookups with Map and define fixed choices with enums, then read them with exhaustive switch support.', conceptId: 'dart-maps-enums' },
        { id: 'p2-t8', title: 'Null Safety and Late Variables', blurb: 'Use non-nullable types, late variables and null-aware operators so null crashes disappear at compile time.', conceptId: 'dart-null-safety' },
        { id: 'p2-t9', title: 'Classes and Objects', blurb: 'Model real things with classes, constructors, fields, getters and setters and understand instance lifecycles.', conceptId: 'dart-classes' },
        { id: 'p2-t10', title: 'Inheritance and Abstract Classes', blurb: 'Reuse behaviour with inheritance, override methods and design contracts with abstract classes and interfaces.', conceptId: 'dart-inheritance' },
        { id: 'p2-t11', title: 'Polymorphism, Encapsulation and Mixins', blurb: 'Apply polymorphism and encapsulation, share code with mixins and use class modifiers to control public APIs.', conceptId: 'dart-oop-principles' },
        { id: 'p2-t12', title: 'Exception Handling', blurb: 'Anticipate failures with try, on, catch and finally, plus throwing errors and creating custom exceptions.', conceptId: 'dart-exceptions' },
        { id: 'p2-t13', title: 'Futures, Streams and Async/Await', blurb: 'Await work with futures, react to streams over time and keep the UI responsive while tasks run.', conceptId: 'dart-async' },
        { id: 'p2-t14', title: 'Records, Pattern Matching and JSON', blurb: 'Bundle values with records, match data with Dart 3 patterns and encode or decode JSON with dart:convert.', conceptId: 'dart-records-json' }
      ]
    },
    {
      id: 'phase-3',
      number: 3,
      title: 'Flutter Fundamentals',
      summary: 'Learn how Flutter draws screens: architecture and core widgets first, then layout, input, lifecycle, navigation and theming. By the end you can build and navigate a multi-screen Material app from scratch.',
      topics: [
        { id: 'p3-t1', title: 'The Widget Tree and Flutter Architecture', blurb: 'Understand how Flutter renders one tree of widgets to pixels and why composition beats deep layout containers.', conceptId: 'flutter-widget-architecture' },
        { id: 'p3-t2', title: 'Core Widgets: Text, Image and Icon', blurb: 'Display content with the Text, Image and Icon widgets and style them with TextStyle and BoxFit.', conceptId: 'flutter-core-widgets' },
        { id: 'p3-t3', title: 'Stateless and Stateful Widgets', blurb: 'Tell apart widgets that never change from widgets that rebuild when their internal data changes.', conceptId: 'flutter-widget-state' },
        { id: 'p3-t4', title: 'MaterialApp, Scaffold and Design Styles', blurb: 'Wrap your app in MaterialApp, give every screen a Scaffold and switch between Material and Cupertino looks.', conceptId: 'flutter-app-scaffold' },
        { id: 'p3-t5', title: 'Row, Column and Linear Layout', blurb: 'Arrange widgets side by side or top to bottom with Row, Column, MainAxisAlignment and CrossAxisAlignment.', conceptId: 'flutter-linear-layout' },
        { id: 'p3-t6', title: 'Padding, Container and Constraints', blurb: 'Create breathing room with Padding and Container, and learn how constraints flow down the widget tree.', conceptId: 'flutter-container-layout' },
        { id: 'p3-t7', title: 'Stack, Expanded, Spacer and Flex', blurb: 'Layer widgets with Stack and share leftover space using Expanded, Spacer and Flex in responsive rows.', conceptId: 'flutter-stack-layout' },
        { id: 'p3-t8', title: 'Scrolling: ListView and SingleChildScrollView', blurb: 'Scroll long content safely with SingleChildScrollView and build huge lists efficiently with ListView.builder.', conceptId: 'flutter-scrolling' },
        { id: 'p3-t9', title: 'Buttons, TextField and Gestures', blurb: 'Collect input with TextField and buttons, then respond to taps with GestureDetector and InkWell.', conceptId: 'flutter-input-widgets' },
        { id: 'p3-t10', title: 'StatefulWidget, setState and Lifecycle', blurb: 'Trigger rebuilds with setState and manage initState and dispose so state and resources never leak.', conceptId: 'flutter-stateful-lifecycle' },
        { id: 'p3-t11', title: 'Navigation and Passing Arguments', blurb: 'Move between screens with Navigator, named routes and arguments passed safely to the next page.', conceptId: 'flutter-navigation' },
        { id: 'p3-t12', title: 'Theming with ColorScheme and ThemeData', blurb: 'Define ColorScheme and ThemeData so colours, text styles and component defaults stay consistent everywhere.', conceptId: 'flutter-theming' },
        { id: 'p3-t13', title: 'BuildContext, InheritedWidget and Rebuilds', blurb: 'Follow BuildContext up the tree to see how InheritedWidget shares data and avoids needless rebuilds.', conceptId: 'flutter-inherited-widget' }
      ]
    },
    {
      id: 'phase-4',
      number: 4,
      title: 'State Management',
      summary: 'Move beyond setState. Understand why shared state gets hard, how InheritedWidget powers every package above it, then master Provider and Riverpod including async providers, modifiers and lifetime control.',
      topics: [
        { id: 'p4-t1', title: 'Why State Management Matters', blurb: 'Recognise when setState forces needless rebuilds and what problem any state solution must actually solve.', conceptId: 'state-management-motivation' },
        { id: 'p4-t2', title: 'InheritedWidget and InheritedModel Deep Dive', blurb: 'Dig into InheritedWidget and InheritedModel, the mechanism every higher-level state package builds on.', conceptId: 'inherited-widget-pattern' },
        { id: 'p4-t3', title: 'Provider and ChangeNotifier', blurb: 'Expose and read shared state with Provider and ChangeNotifier, then update it from anywhere in the tree.', conceptId: 'provider-pattern' },
        { id: 'p4-t4', title: 'Riverpod Fundamentals', blurb: 'Set up ProviderScope and read values with ref.watch and ref.read inside ConsumerWidget or Consumer.', conceptId: 'riverpod-fundamentals' },
        { id: 'p4-t5', title: 'StateProvider and StateNotifier', blurb: 'Model simple counters and structured state machines with StateProvider, StateNotifier and StateNotifierProvider.', conceptId: 'riverpod-state-providers' },
        { id: 'p4-t6', title: 'Async Providers: FutureProvider and AsyncValue', blurb: 'Load remote data with FutureProvider and StreamProvider and render loading, error and data through AsyncValue.', conceptId: 'riverpod-async' },
        { id: 'p4-t7', title: 'Riverpod Modifiers: .family and .autoDispose', blurb: 'Optimise rebuilds with the select method and control provider lifetimes with .family and .autoDispose.', conceptId: 'riverpod-modifiers' },
        { id: 'p4-t8', title: 'Choosing and Structuring State', blurb: 'Pick the smallest solution that fits, split state by feature and keep business logic out of widget classes.', conceptId: 'state-architecture' }
      ]
    },
    {
      id: 'phase-5',
      number: 5,
      title: 'Data & Backend Integration',
      summary: 'Connect the app to the real world: HTTP requests, JSON models, async-driven UI, forms with validation, on-device storage and authentication flows organised behind a clean service and repository layer.',
      topics: [
        { id: 'p5-t1', title: 'HTTP Requests with the http Package', blurb: 'Add the http package and send GET and POST requests while respecting async boundaries and timeouts.', conceptId: 'http-package' },
        { id: 'p5-t2', title: 'REST APIs and JSON Serialization', blurb: 'Call REST endpoints, decode JSON into typed models and survive missing or malformed fields gracefully.', conceptId: 'rest-json' },
        { id: 'p5-t3', title: 'FutureBuilder and AsyncSnapshot', blurb: 'Drive a widget tree straight from a future and interpret AsyncSnapshot connection states with confidence.', conceptId: 'future-builder' },
        { id: 'p5-t4', title: 'Loading, Error and Empty States', blurb: 'Design spinners, error messages and empty views so every network result has a clear, honest screen.', conceptId: 'async-ui-states' },
        { id: 'p5-t5', title: 'Forms and Input Validation', blurb: 'Build forms with validators, inline error messages and submission flows that never lose user input.', conceptId: 'forms-validation' },
        { id: 'p5-t6', title: 'Local Storage with shared_preferences', blurb: 'Persist small key-value data such as settings, flags and session tokens with shared_preferences.', conceptId: 'shared-preferences' },
        { id: 'p5-t7', title: 'Databases with sqflite', blurb: 'Store structured records on the device with sqflite using tables, queries, inserts and migrations.', conceptId: 'sqflite-storage' },
        { id: 'p5-t8', title: 'Authentication Flows and Tokens', blurb: 'Implement sign-up and sign-in flows, persist tokens and guard screens behind an authenticated session.', conceptId: 'auth-flows' },
        { id: 'p5-t9', title: 'Service and Repository Layer', blurb: 'Split networking into services and repositories so the UI never talks to the internet directly.', conceptId: 'repository-pattern' }
      ]
    },
    {
      id: 'phase-6',
      number: 6,
      title: 'Advanced Flutter',
      summary: 'Grow from competent to professional: responsive layouts, modern routing, dio with interceptors, freezed models, animation, a real testing strategy and performance profiling with DevTools.',
      topics: [
        { id: 'p6-t1', title: 'Responsive and Adaptive Layouts', blurb: 'Adapt layouts with MediaQuery and LayoutBuilder so phones, tablets and desktop widths all look right.', conceptId: 'responsive-layout' },
        { id: 'p6-t2', title: 'Navigation with go_router', blurb: 'Replace scattered Navigator calls with go_router, typed routes, redirects and working deep links.', conceptId: 'go-router' },
        { id: 'p6-t3', title: 'Networking with dio and Interceptors', blurb: 'Upgrade networking with dio, interceptors, timeouts, retries and typed error handling in one place.', conceptId: 'dio-networking' },
        { id: 'p6-t4', title: 'Immutable Models with freezed', blurb: 'Generate immutable models with freezed so copyWith, value equality and JSON support come for free.', conceptId: 'freezed-models' },
        { id: 'p6-t5', title: 'Animations and Implicit Motion', blurb: 'Animate with AnimatedContainer, AnimatedOpacity and AnimatedPositioned for zero-boilerplate motion.', conceptId: 'implicit-animations' },
        { id: 'p6-t6', title: 'Explicit Animations and Custom Paint', blurb: 'Drive timelines with AnimationController, paint custom visuals and add hero transitions between screens.', conceptId: 'explicit-animations' },
        { id: 'p6-t7', title: 'Widget and Golden Tests', blurb: 'Prove widgets behave with widget tests, finders, simulated taps and golden screenshot comparisons.', conceptId: 'widget-testing' },
        { id: 'p6-t8', title: 'Unit and Integration Tests', blurb: 'Cover business logic with unit tests and wire complete flows together with integration tests.', conceptId: 'unit-testing' },
        { id: 'p6-t9', title: 'Performance Profiling with DevTools', blurb: 'Find jank with DevTools, profile rebuilds and remove unnecessary work from the build method.', conceptId: 'performance-profiling' },
        { id: 'p6-t10', title: 'Accessibility and Internationalization', blurb: 'Support screen readers, dynamic text sizes and translations so the app works for every user.', conceptId: 'a11y-i18n' }
      ]
    },
    {
      id: 'phase-7',
      number: 7,
      title: 'Deployment',
      summary: 'Ship it. Configure releases, build signed Android and iOS artefacts, automate everything with CI, submit to the stores and keep a watchful eye on crashes and performance after launch.',
      topics: [
        { id: 'p7-t1', title: 'Release Configuration: Versioning and Icons', blurb: 'Set version names and codes, configure release manifests and generate adaptive launcher icons.', conceptId: 'release-config' },
        { id: 'p7-t2', title: 'Android Builds: APK and AAB Signing', blurb: 'Create signing keys, build signed APK and AAB files and shrink release bundles with obfuscation.', conceptId: 'android-release' },
        { id: 'p7-t3', title: 'iOS Builds: Archive and TestFlight', blurb: 'Archive builds in Xcode, manage distribution profiles and upload builds to TestFlight.', conceptId: 'ios-release' },
        { id: 'p7-t4', title: 'Web and Desktop Targets', blurb: 'Compile for web and desktop, then fix the platform-specific gaps each target exposes.', conceptId: 'web-desktop-release' },
        { id: 'p7-t5', title: 'CI/CD Pipelines', blurb: 'Automate test, build and release with GitHub Actions or Codemagic pipelines triggered on merge.', conceptId: 'ci-cd' },
        { id: 'p7-t6', title: 'Store Submission and Listings', blurb: 'Prepare store listings, screenshots, privacy policies and submit for review with confidence.', conceptId: 'store-submission' },
        { id: 'p7-t7', title: 'Crash Reporting and Monitoring', blurb: 'Track crashes and regressions with Crashlytics or Sentry and act on real user reports quickly.', conceptId: 'crash-monitoring' },
        { id: 'p7-t8', title: 'Final Release QA Checklist', blurb: 'Run a last pass over performance, accessibility, permissions, rollback plans and release notes.', conceptId: 'release-qa' }
      ]
    }
  ]
};

window.FLUTTER_LESSONS = [
  {
    id: 'fl-l01',
    phaseId: 'phase-1',
    module: 'Module 1 · Getting Started',
    topic: 'Course Overview and Dart SDK Setup',
    description: 'Orients you in the course, explains what Dart is, and gets the SDK running so print statements, operators and comments all execute locally.',
    videoId: 'CzRQ9mnmh44',
    startSec: 0,
    endSec: 1051,
    durationLabel: '18m',
    objectives: [
      'Explain where Dart sits inside the Flutter stack',
      'Install the Dart SDK and verify it from a terminal',
      'Run print statements and combine values with operators',
      'Write single-line and multi-line comments that document intent'
    ],
    practice: [
      'Print a short introduction about yourself using variables and operators',
      'Take an uncommented snippet and add comments that explain each block'
    ]
  },
  {
    id: 'fl-l02',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Variables and Data Types',
    description: 'Covers declaring variables, choosing types and working with strings and numbers through the longest early stretch of the course.',
    videoId: 'CzRQ9mnmh44',
    startSec: 1051,
    endSec: 4295,
    durationLabel: '54m',
    objectives: [
      'Declare variables with var, final, const and explicit types',
      'Choose between int, double, bool, String and dynamic',
      'Convert between types and interpolate values into strings',
      'Explain why final and const prevent accidental reassignment'
    ],
    practice: [
      'Build a unit converter that prints results with string interpolation',
      'Refactor a script to use final wherever a value never changes'
    ]
  },
  {
    id: 'fl-l03',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Control Flow and Practice Exercise',
    description: 'Branches with conditionals and switch statements, then applies them directly in a guided practice exercise.',
    videoId: 'CzRQ9mnmh44',
    startSec: 4295,
    endSec: 6366,
    durationLabel: '35m',
    objectives: [
      'Branch with if, else if and else',
      'Switch over values with guarded cases',
      'Combine conditions with logical operators',
      'Pick the right branch structure while solving the exercise'
    ],
    practice: [
      'Write a grade classifier that prints a letter for a numeric score',
      'Convert one long if-chain into a switch statement'
    ]
  },
  {
    id: 'fl-l04',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Loops',
    description: 'Builds the repetition toolkit: for, while, do-while and for-in loops with break and continue for control.',
    videoId: 'CzRQ9mnmh44',
    startSec: 6366,
    endSec: 7849,
    durationLabel: '25m',
    objectives: [
      'Iterate with for, while and do-while loops',
      'Walk collections with for-in',
      'Control iteration with break and continue',
      'Avoid off-by-one errors in index loops'
    ],
    practice: [
      'Print the multiplication table for any number the user picks',
      'Sum only the even numbers in a list using a loop'
    ]
  },
  {
    id: 'fl-l05',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Functions and Parameters',
    description: 'Turns repeated logic into reusable functions with positional, named and optional parameters plus arrow syntax.',
    videoId: 'CzRQ9mnmh44',
    startSec: 7849,
    endSec: 10013,
    durationLabel: '36m',
    objectives: [
      'Define functions with positional and named parameters',
      'Use optional and required parameters with defaults',
      'Return values and write concise arrow functions',
      'Reason about local scope inside functions'
    ],
    practice: [
      'Write a utility that formats a full name from first and last parts',
      'Add named optional parameters to a function you already wrote'
    ]
  },
  {
    id: 'fl-l06',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Classes, Inheritance and Abstract Classes',
    description: 'Introduces object oriented design: modelling with classes, reusing with inheritance, declaring interfaces and defining abstract contracts.',
    videoId: 'CzRQ9mnmh44',
    startSec: 10013,
    endSec: 15303,
    durationLabel: '1h 28m',
    objectives: [
      'Model entities with classes, fields and constructors',
      'Reuse behaviour through inheritance and super',
      'Declare interfaces with the implements keyword',
      'Design contracts with abstract classes'
    ],
    practice: [
      'Create a Shape class with an area method and two subclasses',
      'Implement an interface that forces a describe method'
    ]
  },
  {
    id: 'fl-l07',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'OOP Principles, Mixins and Class Modifiers',
    description: 'Applies the four OOP principles in Dart, shares behaviour across unrelated classes with mixins and restricts APIs with class modifiers.',
    videoId: 'CzRQ9mnmh44',
    startSec: 15303,
    endSec: 16848,
    durationLabel: '26m',
    objectives: [
      'Apply polymorphism through overridden methods',
      'Hide internals with encapsulation and private members',
      'Share behaviour across unrelated classes with mixins',
      'Restrict library APIs with class modifiers'
    ],
    practice: [
      'Refactor two classes to share a mixin instead of copying code',
      'Make a field private and expose it through a getter'
    ]
  },
  {
    id: 'fl-l08',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Lists, Sets, Maps and Enums',
    description: 'Masters the collection types every Flutter app depends on, plus enums for modelling a fixed set of choices.',
    videoId: 'CzRQ9mnmh44',
    startSec: 16848,
    endSec: 21783,
    durationLabel: '1h 22m',
    objectives: [
      'Create and mutate Lists and Sets',
      'Store key-value data in Maps',
      'Use collection methods like map, where and contains',
      'Model fixed choices with enums'
    ],
    practice: [
      'Build a task list stored in a List and deduplicate it with a Set',
      'Count word frequencies in a Map and print the results sorted'
    ]
  },
  {
    id: 'fl-l09',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Exceptions, Futures and Streams',
    description: 'Handles failure with structured exception handling, then waits on asynchronous work with futures and listens to streams of events.',
    videoId: 'CzRQ9mnmh44',
    startSec: 21783,
    endSec: 26386,
    durationLabel: '1h 17m',
    objectives: [
      'Guard risky code with try, on, catch and finally',
      'Await asynchronous work with futures and async/await',
      'Consume streams that emit values over time',
      'Distinguish synchronous errors from asynchronous failures'
    ],
    practice: [
      'Wrap a parsing function in try/catch that returns a fallback value',
      'Fetch three values asynchronously and print them in order'
    ]
  },
  {
    id: 'fl-l10',
    phaseId: 'phase-2',
    module: 'Module 2 · Dart Foundations',
    topic: 'Records, Patterns and Extensions',
    description: 'Finishes the Dart tour with modern language features: records for multiple returns, pattern matching for destructuring and extensions for existing types.',
    videoId: 'CzRQ9mnmh44',
    startSec: 26386,
    endSec: 27745,
    durationLabel: '23m',
    objectives: [
      'Bundle multiple return values with records',
      'Match types and shapes with pattern matching',
      'Destructure data inside switch statements',
      'Add methods to existing types with extensions'
    ],
    practice: [
      'Return a coordinate pair as a record and destructure it',
      'Write an extension that converts a string to camelCase'
    ]
  },
  {
    id: 'fl-l11',
    phaseId: 'phase-1',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Installing Flutter and Creating a Project',
    description: 'Moves from Dart into Flutter: installs the framework and IDE tooling, creates a project and explores what each folder is for.',
    videoId: 'CzRQ9mnmh44',
    startSec: 27745,
    endSec: 29907,
    durationLabel: '36m',
    objectives: [
      'Explain what Flutter adds on top of plain Dart',
      'Install Flutter and interpret flutter doctor output',
      'Create a project and explore its folder layout',
      'Prepare an emulator or device for testing'
    ],
    practice: [
      'Run flutter doctor and fix at least one reported issue',
      'Create a project named first_steps and document each folder'
    ]
  },
  {
    id: 'fl-l12',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Running the App and First Widgets',
    description: 'Launches the app on an emulator, writes the first real Flutter code and learns what widgets are by styling text.',
    videoId: 'CzRQ9mnmh44',
    startSec: 29907,
    endSec: 32242,
    durationLabel: '39m',
    objectives: [
      'Launch an app on an emulator and read its logs',
      'Explain what a widget is and how widgets compose',
      'Render styled text with the Text widget',
      'Preview the difference between stateless and stateful widgets'
    ],
    practice: [
      'Change the greeting text and observe it with hot reload',
      'Style a Text widget with size, weight and colour'
    ]
  },
  {
    id: 'fl-l13',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Stateless Widgets, Scaffold and the Widget Tree',
    description: 'Defines what state means in Flutter, then builds a proper screen with MaterialApp, Scaffold and extracted widget classes.',
    videoId: 'CzRQ9mnmh44',
    startSec: 32242,
    endSec: 34805,
    durationLabel: '43m',
    objectives: [
      'Explain what state means in Flutter',
      'Build a screen with MaterialApp, Scaffold and an AppBar',
      'Organise layout with Center and extracted widget classes',
      'Locate widgets through BuildContext and the widget tree'
    ],
    practice: [
      'Split one large build method into three small widget classes',
      'Recreate a simple screen with an AppBar, body and centre content'
    ]
  },
  {
    id: 'fl-l14',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Columns, TextFields and Containers',
    description: 'Builds a currency converter screen while learning relative imports, Column layout, text styling, input fields and the rule against heavy build methods.',
    videoId: 'CzRQ9mnmh44',
    startSec: 34805,
    endSec: 39192,
    durationLabel: '1h 13m',
    objectives: [
      'Split code across files with relative imports',
      'Stack children with Column and alignment options',
      'Collect input with TextField and style text',
      'Keep the build method free of complex tasks'
    ],
    practice: [
      'Build a converter form with two fields stacked in a Column',
      'Move a widget into its own file and import it'
    ]
  },
  {
    id: 'fl-l15',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Buttons, AppBar and Lints',
    description: 'Adds interactivity with TextButton and ElevatedButton, customises the AppBar and cleans code up with the flutter_lints package.',
    videoId: 'CzRQ9mnmh44',
    startSec: 39192,
    endSec: 42704,
    durationLabel: '59m',
    objectives: [
      'Trigger actions with TextButton and ElevatedButton',
      'Customise the AppBar with titles and actions',
      'Enable and understand flutter_lints rules',
      'Fix common lint warnings in existing code'
    ],
    practice: [
      'Add two buttons with different styles to one screen',
      'Run the linter and clear every warning it reports'
    ]
  },
  {
    id: 'fl-l16',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'StatefulWidget, setState and Lifecycle',
    description: 'Converts static screens into interactive ones: StatefulWidget, setState rebuilds, initState and dispose, plus a look at Cupertino widgets.',
    videoId: 'CzRQ9mnmh44',
    startSec: 42704,
    endSec: 47393,
    durationLabel: '1h 18m',
    objectives: [
      'Convert a stateless widget into a stateful one',
      'Trigger rebuilds correctly with setState',
      'Allocate and release resources in initState and dispose',
      'Recognise when Cupertino widgets are the better fit'
    ],
    practice: [
      'Build a counter that increments when tapped',
      'Log initState and dispose to watch the lifecycle fire'
    ]
  },
  {
    id: 'fl-l17',
    phaseId: 'phase-3',
    module: 'Module 3 · Flutter Foundations',
    topic: 'Weather App UI: Gestures, Cards and Rows',
    description: 'Follows the weather app demo, adding gesture handling, cards, clipped images, backdrop filters, rows and scrollable content.',
    videoId: 'CzRQ9mnmh44',
    startSec: 47393,
    endSec: 51907,
    durationLabel: '1h 15m',
    objectives: [
      'Recreate the structure shown in the weather app demo',
      'Handle taps with GestureDetector and InkWell',
      'Group content in Card widgets with clipped images',
      'Arrange details in Rows and keep long content scrollable'
    ],
    practice: [
      'Build a weather header card with an icon and temperature',
      'Wrap a long screen body in SingleChildScrollView'
    ]
  },
  {
    id: 'fl-l18',
    phaseId: 'phase-5',
    module: 'Module 4 · Data and Networking',
    topic: 'HTTP Requests and the Weather API',
    description: 'Passes arguments between screens, adds the http package, calls a weather API and handles the future with a loading indicator.',
    videoId: 'CzRQ9mnmh44',
    startSec: 51907,
    endSec: 54415,
    durationLabel: '42m',
    objectives: [
      'Pass arguments between screens before fetching data',
      'Add the http package and send a GET request',
      'Handle a future inside initState and extract fields',
      'Show a loading indicator while the request runs'
    ],
    practice: [
      'Fetch current weather for your city and print the raw JSON',
      'Show a spinner until the response arrives, then hide it'
    ]
  },
  {
    id: 'fl-l19',
    phaseId: 'phase-5',
    module: 'Module 4 · Data and Networking',
    topic: 'FutureBuilder, ListView and intl',
    description: 'Replaces manual future handling with FutureBuilder, interprets AsyncSnapshot states, renders large lists and formats dates with intl.',
    videoId: 'CzRQ9mnmh44',
    startSec: 54415,
    endSec: 57935,
    durationLabel: '59m',
    objectives: [
      'Drive a widget tree from FutureBuilder',
      'Interpret AsyncSnapshot connection states',
      'Render long lists efficiently with ListView.builder',
      'Format dates and numbers with the intl package'
    ],
    practice: [
      'Replace manual future handling with a FutureBuilder',
      'Format a raw timestamp into a readable local date'
    ]
  },
  {
    id: 'fl-l20',
    phaseId: 'phase-3',
    module: 'Module 5 · Layout and Navigation',
    topic: 'Layout Principles, Three Trees and Shop Setup',
    description: 'Explains how Flutter lays out widgets and renders three trees, then sets up the shop project with fonts, theme, ColorScheme, SafeArea, Expanded and Chip.',
    videoId: 'CzRQ9mnmh44',
    startSec: 57935,
    endSec: 63017,
    durationLabel: '1h 25m',
    objectives: [
      'Explain how constraints and layout decisions flow',
      'Describe the widget, element and render trees',
      'Set up fonts, theme and ColorScheme for a real app',
      'Build a header using SafeArea, Expanded and Chip'
    ],
    practice: [
      'Create a ColorScheme and apply it through ThemeData',
      'Rebuild the shop header with SafeArea and Expanded'
    ]
  },
  {
    id: 'fl-l21',
    phaseId: 'phase-3',
    module: 'Module 5 · Layout and Navigation',
    topic: 'Product List and Detail Pages',
    description: 'Renders dummy product data as images and a scrollable list, then designs a detail page using Spacer and Flex for spacing.',
    videoId: 'CzRQ9mnmh44',
    startSec: 63017,
    endSec: 67053,
    durationLabel: '1h 7m',
    objectives: [
      'Load and display images from assets or URLs',
      'Render a scrollable product list on the home page',
      'Build a detail page with Spacer and Flex',
      'Reuse a product tile widget across screens'
    ],
    practice: [
      'Show a list of eight products from dummy data',
      'Design a detail screen with image, price and an action row'
    ]
  },
  {
    id: 'fl-l22',
    phaseId: 'phase-3',
    module: 'Module 5 · Layout and Navigation',
    topic: 'Navigation, Bottom Nav and the Cart Page',
    description: 'Covers Navigator and routing behind the scenes, a BottomNavigationBar with IndexedStack tabs and a cart page built from ListTiles.',
    videoId: 'CzRQ9mnmh44',
    startSec: 67053,
    endSec: 69758,
    durationLabel: '45m',
    objectives: [
      'Push and pop routes with Navigator',
      'Explain how Navigator keeps a stack of routes',
      'Switch tabs with BottomNavigationBar and IndexedStack',
      'Build a cart page from ListTile rows'
    ],
    practice: [
      'Add three tabs that each preserve their own scroll state',
      'Open a detail page from a list item and navigate back'
    ]
  },
  {
    id: 'fl-l23',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management',
    topic: 'Provider, SnackBar and Dialogs',
    description: 'Moves shared state into a provider so any widget can update the cart, then confirms actions with SnackBars, Dialogs and context extensions.',
    videoId: 'CzRQ9mnmh44',
    startSec: 69758,
    endSec: 72595,
    durationLabel: '47m',
    objectives: [
      'Move shared state into a provider and read it anywhere',
      'Update the cart from deep inside the widget tree',
      'Confirm destructive actions with SnackBar and Dialog',
      'Use context extension methods for shorter provider access'
    ],
    practice: [
      'Add an item to the cart and watch the badge update instantly',
      'Show a confirmation dialog before clearing the cart'
    ]
  },
  {
    id: 'fl-l24',
    phaseId: 'phase-6',
    module: 'Module 7 · Responsive UI',
    topic: 'Responsive UI with MediaQuery and LayoutBuilder',
    description: 'Reads screen size with MediaQuery, rebuilds layouts with LayoutBuilder, compares both tools and finishes with a responsive weather app challenge.',
    videoId: 'CzRQ9mnmh44',
    startSec: 72595,
    endSec: 74862,
    durationLabel: '38m',
    objectives: [
      'Read screen size and orientation with MediaQuery',
      'Rebuild layouts conditionally with LayoutBuilder',
      'Choose between MediaQuery and LayoutBuilder deliberately',
      'Make the weather app adapt to phone and tablet widths'
    ],
    practice: [
      'Switch a two-column layout to one column below 600px',
      'Complete the responsive weather app challenge on a tablet emulator'
    ]
  },
  {
    id: 'fl-l25',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management (Riverpod)',
    topic: 'Why Riverpod and ProviderScope',
    description: 'Introduces Riverpod, explains the problems it solves over plain Provider and wraps the whole app in a ProviderScope.',
    videoId: 'pwflXIA-6YQ',
    startSec: 0,
    endSec: 187,
    durationLabel: '3m',
    objectives: [
      'List the problems Riverpod fixes in Provider',
      'Add the flutter_riverpod package to a project',
      'Wrap the app root with ProviderScope',
      'Explain why providers live outside the widget tree'
    ],
    practice: [
      'Add Riverpod to a fresh project and wrap MaterialApp',
      'Write a short note on when Riverpod beats plain setState'
    ]
  },
  {
    id: 'fl-l26',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management (Riverpod)',
    topic: 'Provider, ConsumerWidget and Consumer',
    description: 'Declares a first provider and reads it two ways, comparing the ConsumerWidget class with the Consumer builder widget.',
    videoId: 'pwflXIA-6YQ',
    startSec: 187,
    endSec: 821,
    durationLabel: '11m',
    objectives: [
      'Declare a simple Provider of a value',
      'Read providers inside a ConsumerWidget',
      'Wrap a subtree with the Consumer builder',
      'Choose between ConsumerWidget and Consumer'
    ],
    practice: [
      'Expose a greeting string from a provider and render it',
      'Rewrite your ConsumerWidget version using Consumer'
    ]
  },
  {
    id: 'fl-l27',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management (Riverpod)',
    topic: 'ref.watch, ref.read and StateProvider',
    description: 'Draws the crucial line between watching and reading providers, then mutates simple state with StateProvider.',
    videoId: 'pwflXIA-6YQ',
    startSec: 821,
    endSec: 1525,
    durationLabel: '12m',
    objectives: [
      'Explain when to use ref.watch versus ref.read',
      'Mutate simple state with StateProvider',
      'Know when a StatefulConsumerWidget still fits',
      'Avoid rebuilding an entire screen by mistake'
    ],
    practice: [
      'Build a counter driven by a StateProvider',
      'Find and fix a bug caused by ref.watch inside an event handler'
    ]
  },
  {
    id: 'fl-l28',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management (Riverpod)',
    topic: 'StateNotifier, Select and ChangeNotifier',
    description: 'Models structured state with StateNotifier, subscribes only to the slice a widget needs and bridges existing ChangeNotifier models.',
    videoId: 'pwflXIA-6YQ',
    startSec: 1525,
    endSec: 3221,
    durationLabel: '28m',
    objectives: [
      'Model structured state with StateNotifier',
      'Select only the property a widget depends on',
      'Wrap ChangeNotifier models with ChangeNotifierProvider',
      'Decide between StateNotifier and ChangeNotifierProvider'
    ],
    practice: [
      'Create a cart StateNotifier with add and remove actions',
      'Use select so a price label does not rebuild the whole screen'
    ]
  },
  {
    id: 'fl-l29',
    phaseId: 'phase-4',
    module: 'Module 6 · State Management (Riverpod)',
    topic: 'AsyncValue, Streams and Riverpod Modifiers',
    description: 'Renders async data with AsyncValue, loads one-off futures and live streams, then controls provider lifetimes with .family and .autoDispose.',
    videoId: 'pwflXIA-6YQ',
    startSec: 3221,
    endSec: 5382,
    durationLabel: '36m',
    objectives: [
      'Render loading, error and data with AsyncValue',
      'Load one-off async data with FutureProvider',
      'Subscribe to live updates with StreamProvider',
      'Cache and release state with .family and .autoDispose'
    ],
    practice: [
      'Render an AsyncValue covering both loading and error branches',
      'Watch a stream provider and clean it up with autoDispose'
    ]
  }
];

window.FLUTTER_PROJECTS = [
  {
    id: 'proj-1',
    number: 1,
    title: 'Profile Card Application',
    phaseId: 'phase-3',
    difficulty: 'beginner',
    description: 'A polished personal profile screen that shows a photo, name, role and quick stats inside a clean, centred card layout.',
    build: 'A single responsive screen presenting your identity with styled cards built from core layout widgets.',
    why: 'Teaches the layout fundamentals every Flutter screen depends on, before any interactivity or shared state is added.',
    prerequisites: ['p1-t4', 'p3-t2', 'p3-t4', 'p3-t5', 'p3-t6'],
    requirements: [
      'Centred avatar image with rounded corners',
      'Name, role and short bio text styled with TextStyle',
      'A Row of stat tiles for projects, followers and years',
      'A consistent colour palette taken from a ColorScheme',
      'No clipping or overflow on narrow screens'
    ],
    plan: [
      'Create a new Flutter project and remove the default counter app',
      'Add a network or asset image and clip it with ClipRRect',
      'Build the text block with a Column, spacing and alignment',
      'Create a reusable stat tile widget and repeat it inside a Row',
      'Wrap everything in a Center and Card for the final polish',
      'Run on two emulator sizes and fix any overflow warnings'
    ],
    expectedUi: 'A centred card on a soft background holding a circular avatar, a bold name, a grey role label, a short bio line and three evenly spaced stat columns beneath it.',
    features: [
      'Rounded avatar with a soft shadow',
      'Reusable stat tile widget',
      'Spacing that survives narrow screens',
      'Colours that work in light and dark presentations'
    ],
    technologies: [
      'Dart 3',
      'Scaffold, Center, Column, Row and Card widgets',
      'ClipRRect and Image',
      'ColorScheme and TextStyle'
    ],
    checklist: [
      'App runs without lint warnings',
      'No RenderFlex overflow on a small screen',
      'Stat tiles reuse a single widget',
      'Text styles come from shared constants or a theme',
      'Avatar stays circular at any size'
    ],
    finalChallenge: 'Add a second card with social links, then switch the whole layout from one column to two columns on wide screens.',
    improvements: [
      'Wrap the screen in a CustomScrollView with a sliver header',
      'Animate the card entrance with AnimatedOpacity',
      'Pull colours from ThemeData instead of hard-coded values',
      'Add a toggle that switches between light and dark presentations'
    ]
  },
  {
    id: 'proj-2',
    number: 2,
    title: 'Calculator',
    phaseId: 'phase-3',
    difficulty: 'beginner',
    description: 'A fully working on-screen calculator with a display, operator keys and chained arithmetic.',
    build: 'A calculator screen whose buttons update a display through local widget state.',
    why: 'Connects functions to state: every key press mutates state and triggers a rebuild you can reason about.',
    prerequisites: ['p2-t5', 'p3-t5', 'p3-t6', 'p3-t9', 'p3-t10'],
    requirements: [
      'Display area showing the current input and result',
      'Digit keys 0 to 9 plus clear, backspace and decimal point',
      'Operators for add, subtract, multiply and divide',
      'Division by zero answered with a friendly message',
      'Visible ripple feedback on every key'
    ],
    plan: [
      'Model the calculation logic as pure Dart functions first',
      'Build the display area inside a Scaffold with a Column',
      'Create a reusable keypad button widget',
      'Wire digit keys to append input with setState',
      'Implement operator chaining and evaluate on equals',
      'Handle divide-by-zero and add a clear action',
      'Style the keypad into a consistent grid with accent colours'
    ],
    expectedUi: 'A dark display strip at the top showing the running expression, above a four-column grid of rounded keys with an orange accent for operators and grey for digits.',
    features: [
      'Chained operations such as two plus three then times four',
      'Backspace and all-clear controls',
      'A guard against dividing by zero',
      'Press feedback on every key'
    ],
    technologies: [
      'Dart functions and an enum for operators',
      'StatefulWidget with setState',
      'Rows inside a Column, or GridView',
      'Expanded for equal key heights'
    ],
    checklist: [
      'Basic arithmetic verified by hand',
      'State resets correctly with clear',
      'No overflow at any font size',
      'Logic functions covered by a quick unit test',
      'Layout works on both tall and short screens'
    ],
    finalChallenge: 'Add memory keys (M+, MR, MC) that survive widget rebuilds, plus a running history line above the display.',
    improvements: [
      'Move calculation state into a provider to show a history drawer',
      'Add haptic feedback on key presses',
      'Support hardware keyboard input on desktop builds',
      'Add percentage and square root operations'
    ]
  },
  {
    id: 'proj-3',
    number: 3,
    title: 'To-Do List',
    phaseId: 'phase-4',
    difficulty: 'intermediate',
    description: 'A task manager where you add, complete, filter and delete to-dos, with the list owned by state outside the widget.',
    build: 'A multi-state task screen whose list, filters and counts come from a single shared state object.',
    why: 'Shows why setState stops scaling and how provider-style state keeps one source of truth for the whole screen.',
    prerequisites: ['p3-t8', 'p3-t10', 'p4-t1', 'p4-t3'],
    requirements: [
      'Add a task from a validated text field',
      'Toggle completion and strike through finished tasks',
      'Filter between all, active and completed views',
      'Delete tasks with a trailing icon or swipe',
      'An empty state message when no tasks match'
    ],
    plan: [
      'Define a Task model with id, title and done flag',
      'Create a TodoState class holding the list and the active filter',
      'Expose the state through a provider at the top of the screen',
      'Build the input row and wire it to the provider',
      'Render tasks with ListView.builder and toggle handlers',
      'Add filter controls and a delete action',
      'Extract an empty-state widget and exercise every interaction'
    ],
    expectedUi: 'A titled app bar over a bright input row, followed by a scrollable list of tasks with checkboxes, a filter bar, and a friendly empty state when nothing matches.',
    features: [
      'Single source of truth for the task list',
      'Three-way filtering with correct counts',
      'Add validation with inline errors',
      'Handled empty and completed states'
    ],
    technologies: [
      'Dart classes and collections',
      'StatefulWidget plus Provider and ChangeNotifier',
      'ListView.builder',
      'Basic form validation'
    ],
    checklist: [
      'Adding, completing and deleting all update instantly',
      'Filter counts are always correct',
      'The provider is the only owner of the list',
      'Unrelated widgets do not rebuild on every change',
      'Empty state appears at the right moment'
    ],
    finalChallenge: 'Move the list into a ChangeNotifier, add an undo SnackBar after deletion and reorder tasks with drag handles.',
    improvements: [
      'Persist tasks with shared_preferences',
      'Add due dates and sort by them',
      'Group tasks by project or tag',
      'Add instant search across titles'
    ]
  },
  {
    id: 'proj-4',
    number: 4,
    title: 'Weather',
    phaseId: 'phase-5',
    difficulty: 'intermediate',
    description: 'A live weather screen that fetches real conditions from a public API and renders them with loading and error states.',
    build: 'A search-and-display weather app driven by HTTP requests, typed JSON models and FutureBuilder rendering.',
    why: 'The bridge from static UI to real apps: networking, JSON parsing and async rendering in one focused project.',
    prerequisites: ['p3-t11', 'p5-t1', 'p5-t2', 'p5-t3'],
    requirements: [
      'Search for a city and request its current conditions',
      'Parse the JSON response into typed model objects',
      'Show temperature, condition, humidity and wind',
      'Display a loading indicator while fetching',
      'Show a retry view when the request fails'
    ],
    plan: [
      'Add the http package and request a forecast endpoint',
      'Parse the JSON into a Weather model with named fields',
      'Build the weather screen layout from static data first',
      'Replace static data with a future handled in initState',
      'Refactor rendering into a FutureBuilder',
      'Add loading and error branches for every snapshot state',
      'Format dates with intl and polish the visuals'
    ],
    expectedUi: 'A gradient background with a large temperature number, a condition icon, a row of detail tiles and a date strip below; a spinner while loading and a retry card on failure.',
    features: [
      'Real API data mapped into typed models',
      'FutureBuilder driven UI',
      'Loading, error and success states',
      'Formatted local dates'
    ],
    technologies: [
      'http package',
      'dart:convert JSON decoding',
      'FutureBuilder and AsyncSnapshot',
      'intl for date formatting',
      'A public weather API such as Open-Meteo'
    ],
    checklist: [
      'Real data appears for a real city',
      'Loading state shows before data arrives',
      'Failure shows a retry option',
      'The model survives missing fields',
      'No unhandled exceptions land in the console'
    ],
    finalChallenge: 'Cache the last searched city so reopening the app shows it instantly, and add pull-to-refresh with RefreshIndicator.',
    improvements: [
      'Add hourly and daily forecast sections',
      'Switch networking to dio with interceptors',
      'Animate the temperature number when it changes',
      'Support switching between Celsius and Fahrenheit'
    ]
  },
  {
    id: 'proj-5',
    number: 5,
    title: 'Expense Tracker',
    phaseId: 'phase-5',
    difficulty: 'intermediate',
    description: 'An app that records income and expenses, stores them on the device and summarises spending over time.',
    build: 'A transaction ledger with a validated entry form, local persistence and running balance summaries.',
    why: 'Combines forms, local storage and summary math: the pattern behind most real productivity apps.',
    prerequisites: ['p4-t3', 'p5-t5', 'p5-t6', 'p5-t7'],
    requirements: [
      'Add transactions with title, amount, category and date',
      'Validate amounts and require a category',
      'List transactions newest first with swipe delete',
      'Show a running balance and a category breakdown',
      'Persist everything locally between sessions'
    ],
    plan: [
      'Model a Transaction entity and a category enum',
      'Build the entry form with validators and a date picker',
      'Create a repository that wraps shared_preferences or sqflite',
      'Store and load transactions as JSON or rows',
      'Render the list with ListView and calculate totals',
      'Add a simple category breakdown bar',
      'Wire delete with an undo SnackBar'
    ],
    expectedUi: 'A balance card at the top with income and expense totals, a horizontal category breakdown, and a chronological list where each row shows an icon, title, date and signed amount.',
    features: [
      'Validated entry form with a date picker',
      'Local persistence behind a repository',
      'Balance and category summaries',
      'Swipe delete with undo'
    ],
    technologies: [
      'sqflite or shared_preferences',
      'Repository pattern',
      'Forms and validators',
      'Provider for shared transaction state'
    ],
    checklist: [
      'Data survives an app restart',
      'Validation blocks bad input',
      'Totals match the listed rows',
      'Delete removes the row and updates totals',
      'Malformed stored data does not crash the app'
    ],
    finalChallenge: 'Add monthly budget limits per category and warn with a Dialog when spending crosses the limit.',
    improvements: [
      'Export the ledger as CSV',
      'Add search and category filters',
      'Chart spending with a bar chart package',
      'Attach receipt photos with image_picker'
    ]
  },
  {
    id: 'proj-6',
    number: 6,
    title: 'Authentication',
    phaseId: 'phase-5',
    difficulty: 'advanced',
    description: 'Sign-up, sign-in and protected screens with token storage, form validation and session-aware navigation.',
    build: 'A complete auth flow: validated forms, an auth service, persisted session state and guarded routing.',
    why: 'Authentication is the gateway of every real product and teaches guarded routes, secure storage and async form flows.',
    prerequisites: ['p4-t3', 'p5-t5', 'p5-t8', 'p5-t9'],
    requirements: [
      'Validate email and password fields with clear errors',
      'Register and log in against a real or mocked API',
      'Store the session token and restore it on launch',
      'Redirect unauthenticated users to the login screen',
      'Log out and clear all session data'
    ],
    plan: [
      'Create login and register screens with validated forms',
      'Define an AuthService that wraps API calls and errors',
      'Parse the token and user object from the response',
      'Persist the token and read it during app startup',
      'Gate navigation with a redirect based on session state',
      'Add loading and error feedback for every request',
      'Wire logout and test a full session round trip'
    ],
    expectedUi: 'A branded login screen with email and password fields, inline validation, a primary button that shows a spinner, a link to register, and an authenticated home screen showing the user name and a logout action.',
    features: [
      'Validated authentication forms',
      'Token persistence and session restore',
      'Guarded routing for protected screens',
      'Readable errors for bad credentials'
    ],
    technologies: [
      'http or dio',
      'shared_preferences or flutter_secure_storage',
      'Provider or Riverpod for session state',
      'Form widgets and validators'
    ],
    checklist: [
      'Registration and login both succeed',
      'Invalid credentials show a readable error',
      'Restarting the app keeps the session',
      'Logged-out users cannot open protected screens',
      'Logout clears every trace of the session'
    ],
    finalChallenge: 'Add refresh-token handling with an automatic retry after a 401 response, plus a session-expired Dialog.',
    improvements: [
      'Add sign-in with Google or Apple',
      'Implement a password reset flow',
      'Add biometric unlock on supported devices',
      'Rate-limit failed attempts locally'
    ]
  },
  {
    id: 'proj-7',
    number: 7,
    title: 'Notes',
    phaseId: 'phase-6',
    difficulty: 'advanced',
    description: 'A full notes app with typed models, dio networking, go_router navigation and local database persistence.',
    build: 'An offline-first notes workspace with typed routing, generated immutable models and a merged remote-plus-local repository.',
    why: 'Brings every advanced tool together: routing, typed state, clean networking and tests around real features.',
    prerequisites: ['p5-t7', 'p6-t2', 'p6-t3', 'p6-t4'],
    requirements: [
      'Create, edit, pin and delete notes with rich titles',
      'Navigate between list, detail and editor with go_router',
      'Fetch remote notes with dio and merge with local copies',
      'Use freezed models for immutable note data',
      'Search notes instantly by title and tag'
    ],
    plan: [
      'Scaffold the project with go_router and a feature folder layout',
      'Define a freezed Note model with copyWith and JSON support',
      'Build list, detail and editor routes with typed parameters',
      'Implement a dio client with an interceptor for errors',
      'Write a repository that merges remote and sqflite data',
      'Add search and pin toggling through a Riverpod provider',
      'Cover the repository and router with tests'
    ],
    expectedUi: 'A two-pane layout on wide screens showing the note list beside the editor, collapsing to a single pushed flow on phones, with pinned notes grouped at the top and a search bar under the app bar.',
    features: [
      'Typed routing with go_router',
      'Immutable freezed models',
      'dio with error interceptors',
      'Offline-first repository and instant search'
    ],
    technologies: [
      'go_router',
      'dio',
      'freezed with build_runner',
      'Riverpod providers',
      'sqflite',
      'Widget and unit tests'
    ],
    checklist: [
      'Routes open by typed path without manual context calls',
      'Models regenerate cleanly with build_runner',
      'Notes still load without a network connection',
      'Search results update as you type',
      'Unit tests cover the repository merge logic'
    ],
    finalChallenge: 'Add shared notes fed by a websocket stream rendered through a StreamProvider, keeping the list live across devices.',
    improvements: [
      'Add markdown editing',
      'Resolve sync conflicts with a last-write-wins strategy',
      'Add archive and trash views',
      'Share a note as plain text'
    ]
  },
  {
    id: 'proj-8',
    number: 8,
    title: 'Full-Scale App',
    phaseId: 'phase-7',
    difficulty: 'expert',
    description: 'A production-ready application taken from architecture review through automated testing, CI and store release.',
    build: 'A shipped release: profiled, tested, signed, monitored and delivered by an automated pipeline.',
    why: 'Proves the whole roadmap by producing a maintained, monitored, signed release instead of stopping at a demo.',
    prerequisites: ['p6-t1', 'p6-t7', 'p6-t9', 'p7-t5'],
    requirements: [
      'Responsive layout verified on phone, tablet and desktop widths',
      'Widget and unit test suites passing in CI',
      'Performance profiled with no avoidable jank',
      'Signed Android and iOS builds produced by the pipeline',
      'Crash reporting wired into release builds'
    ],
    plan: [
      'Audit the app and pick the features to take to release',
      'Refactor toward feature modules with clear state boundaries',
      'Raise widget and unit coverage around critical flows',
      'Profile with DevTools and fix the measured jank',
      'Configure signing, icons, versioning and permissions',
      'Create a CI pipeline that tests, builds and signs on merge',
      'Submit to internal testing tracks and watch the first reports'
    ],
    expectedUi: 'The finished app running identically across screen sizes, with signed artefacts in the pipeline dashboard and a monitoring console showing crash-free sessions for the release build.',
    features: [
      'Automated test and build pipeline',
      'Signed release artefacts for both stores',
      'Responsive layouts across breakpoints',
      'Profiling fixes backed by measurements'
    ],
    technologies: [
      'GitHub Actions or Codemagic',
      'flutter test and integration_test',
      'flutter build apk, appbundle and ipa',
      'DevTools performance overlay',
      'Crashlytics or Sentry'
    ],
    checklist: [
      'CI turns red on a failing test',
      'Release build tree-shakes unused icons',
      'Both store artefacts sign successfully',
      'The performance overlay shows no severe jank',
      'Crash reports reach the monitoring dashboard',
      'A rollback plan is documented before submission'
    ],
    finalChallenge: 'Run a staged rollout: ship to ten percent of testers, watch the metrics for a week and automate a rollback if crash rates spike.',
    improvements: [
      'Add a beta channel with in-app update prompts',
      'Measure feature adoption with analytics events',
      'Introduce feature flags for risky changes',
      'Document an on-call runbook for release incidents'
    ]
  }
];
