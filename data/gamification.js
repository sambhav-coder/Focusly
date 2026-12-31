// Focusly — gamification definitions: XP rules, mountain checkpoints, badges
// and the certificate completion criteria. Every value here is derived from
// real learning records; nothing is awarded for clicks alone.
(function () {
  'use strict';

  const XP = {
    conceptLearned: 5,
    topicCompleted: 10,
    lessonCompleted: 15,
    questionAttempted: 5,
    questionSolved: 20,
    quizPassed: 30,
    projectCompleted: 50,
    sprintDayCompleted: 25
  };

  const QUIZ_PASS_RATIO = 0.7;

  function roadmapStats(state, track) {
    const rm = (window.FOCUSLY_ROADMAPS || {})[track];
    if (!rm || !rm.phases) return { topics: 0, done: 0, pct: 0, phases: 0, phasesDone: 0 };
    let topics = 0;
    let done = 0;
    let phasesDone = 0;
    rm.phases.forEach((phase) => {
      let phaseTopics = 0;
      let phaseDone = 0;
      phase.topics.forEach((t) => {
        topics++;
        phaseTopics++;
        if (state.progress.topics[t.id]) {
          done++;
          phaseDone++;
        }
      });
      if (phaseTopics > 0 && phaseDone === phaseTopics) phasesDone++;
    });
    return {
      topics,
      done,
      phases: rm.phases.length,
      phasesDone,
      pct: topics ? Math.round((done / topics) * 100) : 0
    };
  }

  function questionStats(state) {
    const entries = Object.values(state.progress.questions);
    const statusOf = (v) => (v && typeof v === 'object' ? v.status : v);
    const solved = entries.filter((s) => statusOf(s) === 'solved').length;
    const attempted = entries.filter((s) => statusOf(s) === 'attempted' || statusOf(s) === 'revision').length;
    const total = (window.A2Z_SHEET ? countPractice(window.A2Z_SHEET.modules) : 0) || 1;
    return { solved, attempted, total, pct: Math.min(100, Math.round((solved / total) * 100)) };
  }

  function countPractice(modules) {
    let n = 0;
    (modules || []).forEach((m) => {
      if (m.type === 'item') {
        if (m.kind !== 'learning' && m.kind !== 'contest') n++;
      } else if (m.children) n += countPractice(m.children);
    });
    return n;
  }

  function lessonStats(state) {
    const lessons = window.FLUTTER_LESSONS || [];
    const total = lessons.length || 1;
    const done = lessons.filter((l) => state.progress.lessons[l.id] === 'completed').length;
    return { done, total, pct: Math.round((done / total) * 100) };
  }

  function projectStats(state) {
    const projects = window.FLUTTER_PROJECTS || [];
    const total = projects.length || 1;
    const done = projects.filter((p) => state.progress.projects[p.id] === 'completed').length;
    return { done, total, pct: Math.round((done / total) * 100) };
  }

  function quizStats(state) {
    const attempts = Object.values(state.progress.quizzes);
    const passed = attempts.filter((a) => a.total > 0 && a.score / a.total >= QUIZ_PASS_RATIO).length;
    const best = attempts.reduce((m, a) => Math.max(m, a.total ? a.score / a.total : 0), 0);
    return { taken: attempts.length, passed, bestPct: Math.round(best * 100) };
  }

  function trackProgress(state, track) {
    if (track === 'dsa') {
      const r = roadmapStats(state, 'dsa');
      const q = questionStats(state);
      const quizzes = quizStats(state);
      // A2Z sheet carries the most weight for DSA.
      return Math.round(r.pct * 0.3 + q.pct * 0.6 + Math.min(100, (quizzes.passed / 3) * 100) * 0.1);
    }
    const r = roadmapStats(state, 'flutter');
    const l = lessonStats(state);
    const p = projectStats(state);
    const quizzes = quizStats(state);
    return Math.round(r.pct * 0.3 + l.pct * 0.3 + p.pct * 0.3 + Math.min(100, (quizzes.passed / 3) * 100) * 0.1);
  }

  function bestTrackProgress(state) {
    const tracks = state.user ? state.user.goals : [];
    if (!tracks.length) return 0;
    return Math.max.apply(null, tracks.map((t) => trackProgress(state, t)));
  }

  function hasAnyPhaseComplete(state) {
    return ['dsa', 'flutter'].some((t) => roadmapStats(state, t).phasesDone > 0);
  }

  // ---- mountain checkpoints (drives avatar altitude) ---------------------
  const checkpoints = [
    {
      id: 'ascent-begins',
      label: 'The Ascent Begins',
      hint: 'Register and step onto the trail.',
      test: (state) => !!state.user
    },
    {
      id: 'first-milestone',
      label: 'First Milestone',
      hint: 'Complete your first roadmap topic or video lesson.',
      test: (state) =>
        Object.keys(state.progress.topics).length > 0 ||
        Object.keys(state.progress.lessons).length > 0 ||
        Object.keys(state.progress.concepts).length > 0
    },
    {
      id: 'first-phase',
      label: 'Phase Conquered',
      hint: 'Finish every topic of one roadmap phase.',
      test: (state) => hasAnyPhaseComplete(state)
    },
    {
      id: 'first-quiz',
      label: 'Trial by Questions',
      hint: 'Pass your first topic quiz (70% or higher).',
      test: (state) => quizStats(state).passed > 0
    },
    {
      id: 'first-challenge',
      label: 'Problem Solver',
      hint: 'Solve 10 sheet problems or finish 2 projects.',
      test: (state) => questionStats(state).solved >= 10 || projectStats(state).done >= 2
    },
    {
      id: 'halfway-camp',
      label: 'Halfway Camp',
      hint: 'Reach 50% progress in an enrolled track.',
      test: (state) => bestTrackProgress(state) >= 50
    },
    {
      id: 'advanced-ridge',
      label: 'Advanced Ridge',
      hint: 'Reach 75% progress in an enrolled track.',
      test: (state) => bestTrackProgress(state) >= 75
    },
    {
      id: 'summit',
      label: 'Summit Reached',
      hint: 'Complete a learning track to unlock your certificate.',
      test: (state) => Object.keys(state.certificates).length > 0 || ['dsa', 'flutter'].some((t) => isTrackComplete(state, t))
    }
  ];

  // ---- certificate completion criteria -----------------------------------
  const completion = {
    dsa: {
      criteria: [
        { label: 'Java DSA roadmap — 80% of topics', met: (s) => roadmapStats(s, 'dsa').pct >= 80 },
        { label: 'Striver A2Z sheet — 70% of problems solved', met: (s) => questionStats(s).pct >= 70 },
        { label: 'Pass at least 3 DSA quizzes (70%+)', met: (s) => quizStats(s).passed >= 3 }
      ]
    },
    flutter: {
      criteria: [
        { label: 'Flutter roadmap — 80% of topics', met: (s) => roadmapStats(s, 'flutter').pct >= 80 },
        { label: '80% of course lessons completed', met: (s) => lessonStats(s).pct >= 80 },
        { label: 'Complete at least 6 of 8 projects', met: (s) => projectStats(s).done >= 6 },
        { label: 'Pass at least 3 Flutter quizzes (70%+)', met: (s) => quizStats(s).passed >= 3 }
      ]
    }
  };

  function isTrackComplete(state, track) {
    const def = completion[track];
    if (!def) return false;
    return def.criteria.every((c) => c.met(state));
  }

  function certificateTrackLabel(goals) {
    const hasDsa = goals.includes('dsa');
    const hasFlutter = goals.includes('flutter');
    if (hasDsa && hasFlutter) return 'DSA with Java & Flutter App Development';
    if (hasDsa) return 'DSA with Java Learning Journey';
    return 'Flutter App Development Learning Journey';
  }

  // ---- badges -------------------------------------------------------------
  const badges = [
    { id: 'first-steps', title: 'First Steps', desc: 'Complete your first learning activity.', icon: '◆', test: (s) => s.gamification.history.length > 0 },
    { id: 'streak-3', title: 'Three-Day Flame', desc: 'Learn on 3 consecutive days.', icon: '▲', test: (s) => (s.gamification.streak.current || 0) >= 3 || (s.gamification.streak.best || 0) >= 3 },
    { id: 'streak-7', title: 'Week of Focus', desc: 'Learn on 7 consecutive days.', icon: '▲', test: (s) => (s.gamification.streak.best || 0) >= 7 },
    { id: 'streak-30', title: 'Unbroken Month', desc: 'Keep a 30-day learning streak.', icon: '▲', test: (s) => (s.gamification.streak.best || 0) >= 30 },
    { id: 'problem-solver', title: 'Problem Solver', desc: 'Solve 10 sheet problems.', icon: '✦', test: (s) => questionStats(s).solved >= 10 },
    { id: 'century', title: 'Century Club', desc: 'Solve 100 sheet problems.', icon: '✦', test: (s) => questionStats(s).solved >= 100 },
    { id: 'quiz-ace', title: 'Quiz Ace', desc: 'Score 100% on any quiz.', icon: '❖', test: (s) => quizStats(s).bestPct === 100 },
    { id: 'phase-master', title: 'Phase Master', desc: 'Complete 5 roadmap phases.', icon: '⚑', test: (s) => roadmapStats(s, 'dsa').phasesDone + roadmapStats(s, 'flutter').phasesDone >= 5 },
    { id: 'builder', title: 'App Builder', desc: 'Complete your first Flutter project.', icon: '⬢', test: (s) => projectStats(s).done >= 1 },
    { id: 'full-builder', title: 'Full-Stack Builder', desc: 'Complete all 8 Flutter projects.', icon: '⬢', test: (s) => projectStats(s).done >= 8 },
    { id: 'summit', title: 'Summit', desc: 'Complete a learning track.', icon: '★', test: (s) => ['dsa', 'flutter'].some((t) => isTrackComplete(s, t)) }
  ];

  function evaluate(state) {
    const newlyAwarded = [];

    checkpoints.forEach((cp) => {
      if (!state.gamification.milestones[cp.id] && cp.test(state)) {
        state.gamification.milestones[cp.id] = new Date().toISOString();
        newlyAwarded.push({ kind: 'checkpoint', id: cp.id, label: cp.label });
      }
    });

    badges.forEach((b) => {
      if (!state.gamification.badges[b.id] && b.test(state)) {
        state.gamification.badges[b.id] = new Date().toISOString();
        newlyAwarded.push({ kind: 'badge', id: b.id, label: b.title });
      }
    });

    return newlyAwarded;
  }

  function checkpointProgress(state) {
    const achieved = checkpoints.filter((cp) => state.gamification.milestones[cp.id] || cp.test(state)).length;
    return { achieved, total: checkpoints.length, ratio: achieved / checkpoints.length };
  }

  function nextCheckpoint(state) {
    return checkpoints.find((cp) => !(state.gamification.milestones[cp.id] || cp.test(state))) || null;
  }

  function nextRecommendedAction(state) {
    if (!state.user) return { route: 'aimers', label: 'Complete your registration' };
    const enrolled = state.user.goals || [];
    const track = enrolled.indexOf(state.ui && state.ui.currentTrack) >= 0
      ? state.ui.currentTrack : (enrolled[0] || 'dsa');

    const q = questionStats(state);
    if (q.solved > 0 && q.solved < 10) return { route: track, label: 'Solve your next sheet problem' };

    const quiz = quizStats(state);
    if (quiz.taken === 0) return { route: track, label: 'Take your first topic quiz' };

    if (track === 'flutter') {
      const p = projectStats(state);
      if (p.done === 0) return { route: 'flutter', label: 'Start Project 1 — Profile Card' };
    }

    const r = roadmapStats(state, track);
    if (r.pct < 100) return { route: track, label: 'Continue your roadmap' };
    return { route: 'dashboard', label: 'Review your progress' };
  }

  window.FOCUSLY_GAMIFICATION = {
    XP,
    QUIZ_PASS_RATIO,
    checkpoints,
    badges,
    completion,
    roadmapStats,
    questionStats,
    lessonStats,
    projectStats,
    quizStats,
    trackProgress,
    isTrackComplete,
    certificateTrackLabel,
    evaluate,
    checkpointProgress,
    nextCheckpoint,
    nextRecommendedAction
  };
})();
