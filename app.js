// Focusly Application Logic — Restrictive, Zero-Distraction LMS
(function () {
  const STORAGE_KEY = 'focusly_sambhav_v1';

  const defaultState = {
    activeView: 'home', // 'home' | 'dsa' | 'flutter'
    briefTab: 'github', // 'github' | 'kunal' | 'roadmap'
    activeDay: { dsa: 1, flutter: 1 },
    sidebarTab: { dsa: 'sprint', flutter: 'sprint' },
    completedDays: { dsa: [], flutter: [] },
    checkedTasks: {},
    notes: {},
    roadmapQuery: ''
  };

  let state = loadState();
  let currentVideoSeek = null;

  // Timer state
  let timerMinutes = 25;
  let secondsLeft = 25 * 60;
  let timerInterval = null;

  const mainEl = document.getElementById('main-content');
  const appEl = document.getElementById('app');
  const toastEl = document.getElementById('toast');

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        activeDay: { ...defaultState.activeDay, ...(parsed.activeDay || {}) },
        sidebarTab: { ...defaultState.sidebarTab, ...(parsed.sidebarTab || {}) },
        completedDays: { ...defaultState.completedDays, ...(parsed.completedDays || {}) }
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function isDayUnlocked(courseId, dayNum) {
    if (dayNum === 1) return true;
    return state.completedDays[courseId].includes(dayNum - 1);
  }

  function isDayCompleted(courseId, dayNum) {
    return state.completedDays[courseId].includes(dayNum);
  }

  function getCourseStats(courseId) {
    const course = FOCUSLY_DATA[courseId];
    const totalDays = course.days.length;
    const completed = state.completedDays[courseId].length;
    let totalTasks = 0;
    let doneTasks = 0;
    course.days.forEach((d) => {
      totalTasks += d.tasks.length;
      d.tasks.forEach((t) => {
        if (state.checkedTasks[t.id]) doneTasks++;
      });
    });
    return {
      totalDays,
      completedDays: completed,
      totalTasks,
      doneTasks,
      pct: Math.round((doneTasks / Math.max(1, totalTasks)) * 100)
    };
  }

  function buildEmbedUrl(dayObj, courseId) {
    if (courseId === 'dsa') {
      if (dayObj.videoType === 'playlist') {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${dayObj.playlistId}&index=${dayObj.playlistIndex}&rel=0&modestbranding=1`;
      }
      return `https://www.youtube-nocookie.com/embed/${dayObj.videoId}?rel=0&modestbranding=1`;
    } else {
      const start = currentVideoSeek !== null ? currentVideoSeek : (dayObj.startSec || 0);
      return `https://www.youtube-nocookie.com/embed/${dayObj.videoId}?start=${start}&rel=0&modestbranding=1`;
    }
  }

  function updateNavPills() {
    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.activeView);
    });
  }

  function render() {
    updateNavPills();
    if (state.activeView === 'home') {
      renderHome();
    } else {
      renderCourse(state.activeView);
    }
  }

  function renderHome() {
    const dsaStats = getCourseStats('dsa');
    const flStats = getCourseStats('flutter');
    const totalDone = dsaStats.doneTasks + flStats.doneTasks;
    const totalAll = dsaStats.totalTasks + flStats.totalTasks;

    mainEl.innerHTML = `
      <section class="hero-banner">
        <div>
          <h1>Welcome back, Sambhav</h1>
          <p>
            6-Month Paid Flutter Internship Mission &bull; Zero-Distraction Restricted Mode.
            Complete every video and its coding tasks in sequence to unlock the next day.
          </p>
        </div>
        <div class="hero-stats">
          <div class="stat-chip">
            <div class="stat-val" style="color: var(--dsa-accent)">${dsaStats.completedDays}/15</div>
            <div class="stat-lbl">DSA Days Done</div>
          </div>
          <div class="stat-chip">
            <div class="stat-val" style="color: var(--flutter-accent)">${flStats.completedDays}/15</div>
            <div class="stat-lbl">Flutter Days Done</div>
          </div>
          <div class="stat-chip">
            <div class="stat-val">${totalDone}/${totalAll}</div>
            <div class="stat-lbl">Tasks Cleared</div>
          </div>
        </div>
      </section>

      <section class="courses-grid">
        <article class="course-card dsa">
          <span class="course-badge dsa">Course 01 &bull; Java + A2Z</span>
          <h2>DSA Mastery (Kunal Kushwaha &times; Striver A2Z)</h2>
          <p>
            15-Day Java DSA sprint paired with direct LeetCode &amp; GeeksforGeeks submission links
            (zero TakeUForward ₹6K paywall) + full 18-step A2Z roadmap.
          </p>
          <div class="progress-wrap">
            <div class="progress-meta">
              <span>${dsaStats.doneTasks} / ${dsaStats.totalTasks} problems solved</span>
              <span>${dsaStats.pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill dsa" style="width: ${dsaStats.pct}%"></div>
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:auto;">
            <button class="primary-btn btn-dsa" data-open-course="dsa">
              ${dsaStats.completedDays > 0 ? `Resume Day ${state.activeDay.dsa}` : 'Start Day 1'} &rarr;
            </button>
          </div>
        </article>

        <article class="course-card flutter">
          <span class="course-badge flutter">Course 02 &bull; 6-Month Goal</span>
          <h2>Flutter Developer (Rivaan Ranawat + Modern Updates)</h2>
          <p>
            Rivaan’s 20-hr Dart &amp; Flutter course with exact timestamped chapters, practical problems,
            Flutter 3.24–3.29+ deprecation fixes, weekly app targets, and Riverpod 2.
          </p>
          <div class="progress-wrap">
            <div class="progress-meta">
              <span>${flStats.doneTasks} / ${flStats.totalTasks} tasks completed</span>
              <span>${flStats.pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill flutter" style="width: ${flStats.pct}%"></div>
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:auto;">
            <button class="primary-btn btn-flutter" data-open-course="flutter">
              ${flStats.completedDays > 0 ? `Resume Day ${state.activeDay.flutter}` : 'Start Day 1'} &rarr;
            </button>
          </div>
        </article>
      </section>

      <section class="brief-section">
        <div class="brief-tabs">
          <button class="brief-tab ${state.briefTab === 'github' ? 'active' : ''}" data-brief="github">
            Striver A2Z GitHub Audit
          </button>
          <button class="brief-tab ${state.briefTab === 'kunal' ? 'active' : ''}" data-brief="kunal">
            Kunal Kushwaha vs Monu Bhaiya (₹1,200)
          </button>
          <button class="brief-tab ${state.briefTab === 'roadmap' ? 'active' : ''}" data-brief="roadmap">
            6-Month Flutter Internship Plan
          </button>
        </div>
        <div class="brief-body">
          ${renderBriefBody()}
        </div>
      </section>

      <div style="margin-top:20px; display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
        <button class="ext-link-btn" id="export-progress">Export Progress JSON</button>
        <button class="ext-link-btn" id="reset-progress" style="color:#fca5a5;">Reset All Progress</button>
      </div>
    `;

    mainEl.querySelectorAll('[data-open-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentVideoSeek = null;
        state.activeView = btn.dataset.openCourse;
        saveState();
        render();
      });
    });

    mainEl.querySelectorAll('[data-brief]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.briefTab = btn.dataset.brief;
        saveState();
        renderHome();
      });
    });

    document.getElementById('export-progress').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'focusly-progress-sambhav.json';
      a.click();
      showToast('Progress exported!');
    });

    document.getElementById('reset-progress').addEventListener('click', () => {
      if (confirm('Reset all Focusly progress and re-lock all days?')) {
        state = structuredClone(defaultState);
        saveState();
        render();
        showToast('Progress reset.');
      }
    });
  }

  function renderBriefBody() {
    if (state.briefTab === 'github') {
      return `
        <h3>Why Focusly Built Your Own A2Z Tracker (GitHub Verification Result)</h3>
        <p>
          We audited GitHub mirrors of Striver’s A2Z Sheet (such as <code>jayanth2410/Striver-A-Z-DSA-sheet-with-Free-links</code>
          and <code>shootingspeed/striver-a2z</code>). Here is the exact truth:
        </p>
        <ul>
          <li><strong>455 vs 495 Mismatch:</strong> TakeUForward’s current TUF Plus A2Z sheet has <strong>495 problems</strong> (with newly added beginner &amp; platform-specific questions), whereas GitHub mirrors only track the <strong>older 455-problem layout</strong>.</li>
          <li><strong>External Link Gaps:</strong> Even in the 455-problem mirrors, not 100% of questions map to free external submission links (some are editorial-only or TUF-hosted).</li>
          <li><strong>Focusly Solution:</strong> Every DSA problem inside Focusly is verified and linked directly to <strong>LeetCode</strong> or <strong>GeeksforGeeks</strong> where you can submit Java code for free — zero ₹6K paywall.</li>
        </ul>
      `;
    }
    if (state.briefTab === 'kunal') {
      return `
        <h3>Verdict: Kunal Kushwaha (Free) vs Monu Bhaiya Coding Blocks (₹1,200 / 3 Months)</h3>
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Criteria</th>
              <th>Kunal Kushwaha (YouTube)</th>
              <th>Monu Bhaiya (Coding Blocks)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Cost</td>
              <td><strong>₹0 (Free)</strong></td>
              <td>₹1,200 for 3 months renewal</td>
            </tr>
            <tr>
              <td>Core Java, Arrays, BS, Sorting, Recursion, Trees, Heaps</td>
              <td><strong>World-class intuition + memory diagrams</strong></td>
              <td>Very good, structured classroom pace</td>
            </tr>
            <tr>
              <td>Graphs &amp; Dynamic Programming (DP)</td>
              <td><strong>⚠️ Incomplete / Missing on YouTube</strong></td>
              <td>Fully covered in batch</td>
            </tr>
            <tr>
              <td>Recommendation for Sambhav</td>
              <td colspan="2">
                <strong>Save your ₹1,200!</strong> Follow Kunal Kushwaha for Java + Core DSA (Days 1–15 &amp; up to Trees/Heaps),
                and when you reach <strong>Graphs &amp; DP (Step 15–16)</strong>, switch to <strong>Striver’s free YouTube Graphs &amp; DP playlists</strong>.
              </td>
            </tr>
          </tbody>
        </table>
      `;
    }
    return `
      <h3>6-Month Tier-3 to Paid Flutter Internship Blueprint</h3>
      <ul>
        <li><strong>Month 1 (Days 1–30):</strong> Finish 15-Day Dart+Flutter Sprint + 15-Day Java DSA Sprint. Build SplitQuick &amp; SkyPulse Weather App.</li>
        <li><strong>Month 2:</strong> Learn <code>Riverpod 2</code> + <code>GoRouter</code> + Firebase/Supabase Auth. Build a full-stack Habit/Expense Tracker.</li>
        <li><strong>Month 3:</strong> Build a flagship E-Commerce or Real-Time Chat App with clean architecture, unit/widget tests, and GitHub READMEs.</li>
        <li><strong>Month 4:</strong> Learn <code>Bloc</code> (many companies ask for either Riverpod or Bloc), REST + WebSockets, and publish 1 app to Play Store / APK release.</li>
        <li><strong>Months 5–6:</strong> Reach 180–200 Striver A2Z questions (Arrays, BS, LL, Trees, Graphs, basic DP) + apply daily on Internshala, Wellfound, LinkedIn &amp; YC startups with 60s demo videos.</li>
      </ul>
    `;
  }

  function renderCourse(courseId) {
    const course = FOCUSLY_DATA[courseId];
    const currentDayNum = state.activeDay[courseId] || 1;
    const dayObj = course.days.find((d) => d.day === currentDayNum) || course.days[0];
    const tab = state.sidebarTab[courseId] || 'sprint';

    const allTasksDone = dayObj.tasks.every((t) => state.checkedTasks[t.id]);
    const completedThisDay = isDayCompleted(courseId, dayObj.day);
    const nextDayExists = dayObj.day < course.days.length;
    const isFileProtocol = window.location.protocol === 'file:';

    mainEl.innerHTML = `
      <div class="workspace">
        <!-- Sidebar -->
        <aside class="sidebar">
          <div class="sidebar-tabs">
            <button class="sidebar-tab ${tab === 'sprint' ? 'active' : ''}" data-stab="sprint">
              15-Day Sprint
            </button>
            <button class="sidebar-tab ${tab === 'roadmap' ? 'active' : ''}" data-stab="roadmap">
              ${courseId === 'dsa' ? 'Full A2Z Sheet' : 'Weekly Targets'}
            </button>
          </div>

          <div class="lesson-list">
            ${course.days
              .map((d) => {
                const unlocked = isDayUnlocked(courseId, d.day);
                const done = isDayCompleted(courseId, d.day);
                const active = tab === 'sprint' && d.day === dayObj.day;
                const icon = done ? '✓' : unlocked ? '▶' : '🔒';
                return `
                  <button
                    class="lesson-item ${courseId}-course ${active ? 'active' : ''} ${done ? 'completed' : ''} ${!unlocked ? 'locked' : ''}"
                    data-day="${d.day}"
                    data-unlocked="${unlocked}"
                  >
                    <span class="lesson-status-icon">${icon}</span>
                    <div class="lesson-item-meta">
                      <div class="lesson-day">DAY ${String(d.day).padStart(2, '0')} &bull; ${d.duration}</div>
                      <div class="lesson-title">${d.title}</div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </aside>

        <!-- Main Workspace -->
        <section class="lesson-main">
          ${tab === 'roadmap' ? renderRoadmapPanel(courseId) : renderDayWorkspace(courseId, dayObj, allTasksDone, completedThisDay, nextDayExists, isFileProtocol)}
        </section>
      </div>
    `;

    // Sidebar tab handlers
    mainEl.querySelectorAll('[data-stab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sidebarTab[courseId] = btn.dataset.stab;
        saveState();
        renderCourse(courseId);
      });
    });

    // Day click handlers (strict sequential lock)
    mainEl.querySelectorAll('.lesson-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dayNum = Number(btn.dataset.day);
        const unlocked = btn.dataset.unlocked === 'true';
        if (!unlocked) {
          showToast(`Locked! Complete Day ${dayNum - 1} first — no skipping.`);
          return;
        }
        currentVideoSeek = null;
        state.sidebarTab[courseId] = 'sprint';
        state.activeDay[courseId] = dayNum;
        saveState();
        renderCourse(courseId);
      });
    });

    if (tab === 'roadmap') {
      const searchEl = document.getElementById('roadmap-search');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          state.roadmapQuery = e.target.value;
          saveState();
          renderCourse(courseId);
        });
      }
      return;
    }

    // Timestamp jump chips (Flutter)
    mainEl.querySelectorAll('.ts-chip[data-sec]').forEach((chip) => {
      chip.addEventListener('click', () => {
        currentVideoSeek = Number(chip.dataset.sec);
        const iframe = document.getElementById('course-video-iframe');
        if (iframe) {
          iframe.src = buildEmbedUrl(dayObj, courseId);
          showToast(`Jumped video to ${chip.dataset.time}`);
        }
      });
    });

    // Task checkboxes
    mainEl.querySelectorAll('.task-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) {
          state.checkedTasks[cb.dataset.taskId] = true;
        } else {
          delete state.checkedTasks[cb.dataset.taskId];
        }
        saveState();
        renderCourse(courseId);
      });
    });

    // Notes autosave
    const notesEl = document.getElementById('day-notes');
    if (notesEl) {
      notesEl.addEventListener('input', () => {
        state.notes[`${courseId}-${dayObj.day}`] = notesEl.value;
        saveState();
      });
    }

    // Complete & Unlock button
    const completeBtn = document.getElementById('complete-day-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        if (!isDayCompleted(courseId, dayObj.day)) {
          state.completedDays[courseId].push(dayObj.day);
        }
        if (nextDayExists) {
          state.activeDay[courseId] = dayObj.day + 1;
          currentVideoSeek = null;
          showToast(`Day ${dayObj.day} completed! Day ${dayObj.day + 1} is now unlocked.`);
        } else {
          showToast(`Congratulations Sambhav! You completed the 15-Day ${courseId.toUpperCase()} Sprint!`);
        }
        saveState();
        renderCourse(courseId);
      });
    }
  }

  function renderDayWorkspace(courseId, dayObj, allTasksDone, completedThisDay, nextDayExists, isFileProtocol) {
    const embedUrl = buildEmbedUrl(dayObj, courseId);
    const noteKey = `${courseId}-${dayObj.day}`;
    const noteVal = state.notes[noteKey] || '';

    const timelineChips =
      courseId === 'flutter' && dayObj.timestamps
        ? dayObj.timestamps
            .map(
              (ts) => `
              <button class="ts-chip" data-sec="${ts.sec}" data-time="${ts.time}" title="Jump video to ${ts.time}">
                <span class="ts-time">${ts.time}</span>
                <span>${ts.label}</span>
              </button>
            `
            )
            .join('')
        : (dayObj.timeline || [])
            .map(
              (tl) => `
              <span class="ts-chip">
                <span class="ts-time">${tl.time}</span>
                <span>${tl.label}</span>
              </span>
            `
            )
            .join('');

    const updatesBanner =
      courseId === 'flutter' && dayObj.updates && dayObj.updates.length
        ? `
          <div class="update-alert">
            <h3>Modern Flutter (3.24–3.29+) &amp; Dart 3 Update Notes</h3>
            <ul style="padding-left:18px; margin-top:6px;">
              ${dayObj.updates.map((u) => `<li>${u}</li>`).join('')}
            </ul>
          </div>
        `
        : '';

    return `
      <div class="lesson-header-card">
        <div>
          <div class="lesson-day" style="font-size:12px; color:var(--${courseId}-accent)">
            ${courseId === 'dsa' ? 'DSA MASTERY' : 'FLUTTER DEVELOPER'} &bull; DAY ${dayObj.day} OF 15
          </div>
          <h1>${dayObj.title}</h1>
          <div class="lesson-subtitle">
            ${courseId === 'dsa' ? `Kunal Kushwaha: ${dayObj.kunalTopic}` : `Rivaan Ranawat: ${dayObj.rivaanSection}`}
          </div>
        </div>
        <span class="course-badge ${courseId}">
          ${completedThisDay ? 'Completed ✓' : 'In Progress'}
        </span>
      </div>

      ${
        isFileProtocol
          ? `<div class="update-alert">
               <h3>Tip for YouTube Embeds on Windows</h3>
               <p>You opened <code>index.html</code> via <code>file://</code>. If YouTube shows "Error 153", double-click <code>start-focusly.bat</code> in your FOCUSLY folder to run at <code>http://localhost:8080</code>.</p>
             </div>`
          : ''
      }

      <div class="video-card">
        <div class="video-wrapper">
          <iframe
            id="course-video-iframe"
            src="${embedUrl}"
            title="${dayObj.title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
        <div class="video-controls-bar">
          <div class="timestamp-chips">
            ${timelineChips}
          </div>
          <div class="video-note-bar">
            <span>Distraction-free embedded player (no sidebar recommendations).</span>
            ${
              courseId === 'flutter'
                ? '<span>Click any timestamp chip above to jump directly to that chapter.</span>'
                : '<span>Follow the video timeline above, then solve every Striver A2Z question below.</span>'
            }
          </div>
        </div>
      </div>

      ${updatesBanner}

      <div class="panel-card">
        <h2>
          <span>${courseId === 'dsa' ? 'Striver A2Z Practice Questions (Free Platforms)' : 'Practical Tasks & Coding Problems'}</span>
          <span style="font-size:12px; color:var(--text-secondary); font-family:var(--font-mono);">
            ${dayObj.tasks.filter((t) => state.checkedTasks[t.id]).length}/${dayObj.tasks.length} Done
          </span>
        </h2>
        <div class="task-list">
          ${dayObj.tasks
            .map((t) => {
              const checked = !!state.checkedTasks[t.id];
              return `
                <div class="task-row ${checked ? 'done' : ''}">
                  <label class="task-left">
                    <input type="checkbox" class="task-checkbox" data-task-id="${t.id}" ${checked ? 'checked' : ''} />
                    <div>
                      <div class="task-title">${t.title}</div>
                      <div class="task-desc">${t.desc}</div>
                    </div>
                  </label>
                  <div class="task-badges">
                    <span class="diff-badge diff-${t.difficulty}">${t.difficulty}</span>
                    ${
                      t.url
                        ? `<a class="ext-link-btn" href="${t.url}" target="_blank" rel="noopener noreferrer">Solve on ${t.platform} &nearr;</a>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="panel-card">
        <h2>Day ${dayObj.day} Quick Notes</h2>
        <textarea id="day-notes" class="notes-area" placeholder="Write key takeaways, mistakes to avoid, or code snippets for Day ${dayObj.day}...">${noteVal}</textarea>
      </div>

      <div class="gate-bar">
        <div>
          <strong>Sequential Lock Gate</strong>
          <div style="font-size:13px; color:var(--text-secondary);">
            ${
              allTasksDone
                ? 'All tasks checked! You are ready to unlock the next day.'
                : 'Check off all tasks/questions above to unlock the next day.'
            }
          </div>
        </div>
        <button
          id="complete-day-btn"
          class="primary-btn ${courseId === 'dsa' ? 'btn-dsa' : 'btn-flutter'}"
          ${!allTasksDone ? 'disabled' : ''}
        >
          ${
            completedThisDay
              ? nextDayExists
                ? `Completed ✓ (Go to Day ${dayObj.day + 1})`
                : '15-Day Sprint Completed ✓'
              : nextDayExists
              ? `Mark Day ${dayObj.day} Complete & Unlock Day ${dayObj.day + 1}`
              : 'Complete Final Day ✓'
          }
        </button>
      </div>
    `;
  }

  function renderRoadmapPanel(courseId) {
    if (courseId === 'dsa') {
      const q = (state.roadmapQuery || '').toLowerCase();
      const filtered = FOCUSLY_DATA.dsa.a2zRoadmap.filter(
        (step) =>
          step.title.toLowerCase().includes(q) ||
          step.step.toLowerCase().includes(q) ||
          step.problems.some((p) => p.name.toLowerCase().includes(q))
      );

      return `
        <div class="panel-card">
          <h2>Striver A2Z Complete 18-Step Roadmap (Free Links)</h2>
          <div class="roadmap-controls">
            <input
              id="roadmap-search"
              class="search-input"
              type="text"
              placeholder="Search topic or problem (e.g., Binary Search, DP, Two Sum, Graph)..."
              value="${state.roadmapQuery || ''}"
            />
          </div>
          ${filtered
            .map(
              (s) => `
              <div class="step-card">
                <div class="step-card-header">
                  <div>
                    <strong style="color:var(--dsa-accent); font-family:var(--font-mono);">${s.step}</strong>
                    <h3 style="font-size:15px; margin-top:2px;">${s.title}</h3>
                  </div>
                </div>
                <p style="font-size:12px; color:var(--text-secondary); margin-bottom:10px;">
                  <strong>Instructor Map:</strong> ${s.kunalCoverage}
                </p>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  ${s.problems
                    .map(
                      (p) => `
                      <a class="ext-link-btn" href="${p.url}" target="_blank" rel="noopener noreferrer">
                        ${p.name} (${p.platform}) &nearr;
                      </a>
                    `
                    )
                    .join('')}
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      `;
    }

    return `
      <div class="panel-card">
        <h2>Flutter Weekly Targets, App Ideas &amp; How to Start Building</h2>
        ${FOCUSLY_DATA.flutter.weeklyTargets
          .map(
            (w) => `
            <div class="step-card">
              <div class="step-card-header">
                <strong style="color:var(--flutter-accent); font-family:var(--font-mono);">${w.week}</strong>
              </div>
              <h3 style="font-size:16px; margin-bottom:6px;">${w.goal}</h3>
              <p style="font-size:13px; color:var(--text-primary); margin-bottom:10px;">
                <strong>App Idea:</strong> ${w.appIdea}
              </p>
              <div style="font-size:13px; color:var(--text-secondary);">
                <strong>How to Start Building:</strong>
                <ul style="padding-left:18px; margin-top:6px;">
                  ${w.howToStart.map((step) => `<li style="margin-bottom:4px;">${step}</li>`).join('')}
                </ul>
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    `;
  }

  // Topbar navigation
  document.getElementById('nav-home').addEventListener('click', () => {
    state.activeView = 'home';
    saveState();
    render();
  });

  document.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentVideoSeek = null;
      state.activeView = btn.dataset.view;
      saveState();
      render();
    });
  });

  // Zen mode
  const zenBtn = document.getElementById('zen-toggle');
  zenBtn.addEventListener('click', () => {
    appEl.classList.toggle('zen-mode');
    zenBtn.classList.toggle('active');
  });

  // Focus Timer
  const timerDisplay = document.getElementById('timer-display');
  const timerToggle = document.getElementById('timer-toggle');
  const timerMode = document.getElementById('timer-mode');
  const timerReset = document.getElementById('timer-reset');
  const timerDot = document.getElementById('timer-dot');

  function updateTimerUI() {
    const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const s = String(secondsLeft % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
  }

  timerToggle.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerToggle.textContent = '▶';
      timerDot.classList.remove('running');
    } else {
      timerToggle.textContent = '⏸';
      timerDot.classList.add('running');
      timerInterval = setInterval(() => {
        if (secondsLeft > 0) {
          secondsLeft--;
          updateTimerUI();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          timerToggle.textContent = '▶';
          timerDot.classList.remove('running');
          showToast('Focus session complete! Take a 5-minute break.');
        }
      }, 1000);
    }
  });

  timerMode.addEventListener('click', () => {
    timerMinutes = timerMinutes === 25 ? 50 : 25;
    timerMode.textContent = `${timerMinutes}m`;
    clearInterval(timerInterval);
    timerInterval = null;
    timerToggle.textContent = '▶';
    timerDot.classList.remove('running');
    secondsLeft = timerMinutes * 60;
    updateTimerUI();
  });

  timerReset.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerToggle.textContent = '▶';
    timerDot.classList.remove('running');
    secondsLeft = timerMinutes * 60;
    updateTimerUI();
  });

  render();
})();
