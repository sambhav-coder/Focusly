// Focusly Application Logic — Public Login + Cinematic Intro + 3D Hill-Station Summit + Restrictive Courses
(function () {
  const STORAGE_KEY = 'focusly_sambhav_v2';

  const defaultState = {
    user: null, // { name, email, goals: ['dsa', 'flutter'], avatarDataUrl }
    activeView: 'home', // 'home' | 'dsa' | 'flutter' | 'login'
    activeDay: { dsa: 1, flutter: 1 },
    sidebarTab: { dsa: 'sprint', flutter: 'sprint' },
    completedDays: { dsa: [], flutter: [] },
    checkedTasks: {},
    notes: {},
    roadmapQuery: ''
  };

  let state = loadState();
  let currentVideoSeek = null;
  let scrollHandler = null;

  // Timer state
  let timerMinutes = 25;
  let secondsLeft = 25 * 60;
  let timerInterval = null;

  const mainEl = document.getElementById('main-content');
  const appEl = document.getElementById('app');
  const topbarEl = document.getElementById('topbar');
  const toastEl = document.getElementById('toast');

  // ================= CLIENT-SIDE AI ROBOT AVATAR GENERATOR =================
  function generateRobotAvatarFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');

          // Center-crop square
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;

          ctx.save();
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
          ctx.clip();

          // Slight futuristic contrast boost
          ctx.filter = 'contrast(1.12) saturate(1.18)';
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          ctx.filter = 'none';

          // Subtle cybernetic scanline/rim tint
          const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size / 2);
          grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, size, size);
          ctx.restore();

          // Glowing AI Robot HUD ring
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 14, 0.2, Math.PI * 1.3);
          ctx.stroke();

          resolve(canvas.toDataURL('image/jpeg', 0.88));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ================= CINEMATIC TYPING INTRO =================
  function runIntro() {
    const overlay = document.getElementById('intro-overlay');
    const typedEl = document.getElementById('intro-typed');
    const quoteEl = document.getElementById('intro-quote');
    if (!overlay || !typedEl) return;

    const word = 'Focusly';
    const quotes = [
      '"Discipline beats talent when talent scrolls Reels."',
      '"Every stair climbed brings you closer to the summit."',
      '"Zero distractions. Pure execution. Your certificate awaits."'
    ];

    let idx = 0;
    let quoteIdx = 0;

    const bgInterval = setInterval(() => {
      quoteIdx = (quoteIdx + 1) % quotes.length;
      overlay.classList.remove('bg-shift-1', 'bg-shift-2');
      if (quoteIdx === 1) overlay.classList.add('bg-shift-1');
      if (quoteIdx === 2) overlay.classList.add('bg-shift-2');
      if (quoteEl) quoteEl.textContent = quotes[quoteIdx];
    }, 950);

    const typeInterval = setInterval(() => {
      if (idx < word.length) {
        typedEl.textContent += word[idx];
        idx++;
      } else {
        clearInterval(typeInterval);
        setTimeout(() => {
          clearInterval(bgInterval);
          overlay.classList.add('fade-out');
          setTimeout(() => {
            overlay.style.display = 'none';
          }, 900);
        }, 2400);
      }
    }, 115);
  }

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

  function syncTopbar() {
    const isLoggedIn = !!state.user && state.activeView !== 'login';
    topbarEl.style.display = isLoggedIn ? 'flex' : 'none';
    if (!isLoggedIn) return;

    const topAvatar = document.getElementById('topbar-avatar');
    if (topAvatar) {
      topAvatar.src = state.user.avatarDataUrl || 'assets/sambhav-avatar.jpg';
    }

    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.activeView);
      const v = btn.dataset.view;
      if (v === 'dsa' || v === 'flutter') {
        btn.style.display = state.user.goals.includes(v) ? 'inline-block' : 'none';
      }
    });
  }

  function cleanupSummit() {
    if (scrollHandler) {
      window.removeEventListener('scroll', scrollHandler);
      scrollHandler = null;
    }
    if (window.Focusly3D) {
      window.Focusly3D.destroy();
    }
  }

  function render() {
    cleanupSummit();
    if (!state.user || state.activeView === 'login') {
      syncTopbar();
      mainEl.classList.add('summit-mode');
      renderLogin();
      return;
    }

    syncTopbar();
    if (state.activeView === 'home') {
      renderSummitHome();
    } else {
      mainEl.classList.remove('summit-mode');
      renderCourse(state.activeView);
    }
  }

  // ================= PUBLIC LOGIN / ONBOARDING PAGE (NO GOOGLE LOGIN) =================
  function renderLogin() {
    const existing = state.user || { name: '', email: '', goals: ['dsa', 'flutter'], avatarDataUrl: '' };
    let selectedGoals = new Set(existing.goals && existing.goals.length ? existing.goals : ['dsa', 'flutter']);
    let uploadedAvatar = existing.avatarDataUrl || '';

    mainEl.innerHTML = `
      <section class="login-screen">
        <div class="login-card">
          <div style="font-size:11px; font-family:var(--font-mono); color:var(--gold-accent); letter-spacing:0.12em; margin-bottom:6px;">
            FOCUSLY &bull; DISTRACTION-FREE MISSION CONTROL
          </div>
          <h1>Start Your Mountain Climb</h1>
          <p style="font-size:13px; color:var(--text-secondary); margin: 4px 0 18px;">
            No Google login needed. Enter your details, choose your goal(s), and upload your photo to forge your 3D AI Avatar Robot.
          </p>

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="u-name">Full Name (appears on your Summit Certificate)</label>
              <input id="u-name" class="form-input" type="text" required placeholder="e.g., Sambhav Yadav" value="${existing.name || ''}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="u-email">Email Address</label>
              <input id="u-email" class="form-input" type="email" required placeholder="you@example.com" value="${existing.email || ''}" />
            </div>

            <div class="form-group">
              <span class="form-label">Choose Your Goal (select either or both)</span>
              <div class="goal-grid">
                <label class="goal-option ${selectedGoals.has('dsa') ? 'selected' : ''}" data-goal="dsa">
                  <input type="checkbox" value="dsa" ${selectedGoals.has('dsa') ? 'checked' : ''} style="accent-color:var(--dsa-accent);" />
                  <div>
                    <div style="font-size:13px; font-weight:700;">DSA Mastery</div>
                    <div style="font-size:11px; color:var(--text-secondary);">Kunal + Striver A2Z</div>
                  </div>
                </label>

                <label class="goal-option ${selectedGoals.has('flutter') ? 'selected' : ''}" data-goal="flutter">
                  <input type="checkbox" value="flutter" ${selectedGoals.has('flutter') ? 'checked' : ''} style="accent-color:var(--flutter-accent);" />
                  <div>
                    <div style="font-size:13px; font-weight:700;">Flutter Dev</div>
                    <div style="font-size:11px; color:var(--text-secondary);">Rivaan + Riverpod 2</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">Upload Your Photo (creates your AI Avatar Robot)</span>
              <div class="photo-upload-row">
                <div class="avatar-preview-ring" id="avatar-preview-box">
                  ${
                    uploadedAvatar
                      ? `<img src="${uploadedAvatar}" alt="AI Avatar Preview" />`
                      : `<span style="font-size:22px;">🤖</span>`
                  }
                </div>
                <div style="flex:1;">
                  <input id="u-photo" type="file" accept="image/*" style="font-size:12px; color:var(--text-secondary); width:100%;" />
                  <div style="font-size:11px; color:var(--text-muted); margin-top:4px;">
                    Processed locally in your browser — never uploaded to any server.
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" class="primary-btn btn-flutter" style="width:100%; margin-top:8px; padding:13px;">
              Forge AI Avatar &amp; Enter 3D Mountain &rarr;
            </button>
          </form>
        </div>
      </section>
    `;

    mainEl.querySelectorAll('.goal-option').forEach((card) => {
      const cb = card.querySelector('input[type="checkbox"]');
      cb.addEventListener('change', () => {
        if (cb.checked) selectedGoals.add(cb.value);
        else selectedGoals.delete(cb.value);
        card.classList.toggle('selected', cb.checked);
      });
    });

    document.getElementById('u-photo').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        uploadedAvatar = await generateRobotAvatarFromFile(file);
        document.getElementById('avatar-preview-box').innerHTML = `<img src="${uploadedAvatar}" alt="AI Avatar Preview" />`;
        showToast('AI Robot Avatar forged from your photo!');
      } catch {
        showToast('Could not process image, try another photo.');
      }
    });

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('u-name').value.trim();
      const email = document.getElementById('u-email').value.trim();
      const goals = Array.from(selectedGoals);
      if (!goals.length) {
        showToast('Please select at least one goal (DSA or Flutter).');
        return;
      }
      state.user = {
        name,
        email,
        goals,
        avatarDataUrl: uploadedAvatar || 'assets/sambhav-avatar.jpg'
      };
      state.activeView = 'home';
      saveState();
      render();
    });
  }

  // ================= 3D BROWN HILL-STATION MOUNTAIN SUMMIT =================
  function renderSummitHome() {
    const user = state.user;
    const hasDsa = user.goals.includes('dsa');
    const hasFlutter = user.goals.includes('flutter');

    const dsaStats = getCourseStats('dsa');
    const flStats = getCourseStats('flutter');

    let totTasks = 0;
    let doneTasks = 0;
    if (hasDsa) { totTasks += dsaStats.totalTasks; doneTasks += dsaStats.doneTasks; }
    if (hasFlutter) { totTasks += flStats.totalTasks; doneTasks += flStats.doneTasks; }
    const overallPct = Math.round((doneTasks / Math.max(1, totTasks)) * 100);

    const certGoalLabel = hasDsa && hasFlutter
      ? 'DSA & Flutter Developer Internship Certificate'
      : hasDsa
      ? 'DSA & Algorithms Mastery Certificate'
      : 'Paid Flutter Developer Internship Certificate';

    mainEl.classList.add('summit-mode');
    mainEl.innerHTML = `
      <div class="summit-scroll-container" id="summit-scroll">
        <canvas id="three-canvas"></canvas>

        <div class="summit-hud">
          <div class="hud-card">
            <h2>${user.name}'s Hill-Station Summit</h2>
            <p>
              Your AI Avatar Robot climbs the mountain stairs as you progress. At the peak awaits your
              <strong style="color:var(--gold-accent)">${certGoalLabel}</strong>.
            </p>
          </div>

          <div class="altitude-meter">
            <img src="${user.avatarDataUrl || 'assets/sambhav-avatar.jpg'}" alt="AI Avatar Robot" />
            <div>
              <div style="font-size:11px; font-family:var(--font-mono); color:var(--text-muted)">SUMMIT ALTITUDE</div>
              <div style="font-size:18px; font-weight:800; font-family:var(--font-mono); color:var(--gold-accent)">
                ${overallPct}% CLIMBED
              </div>
            </div>
          </div>
        </div>

        <div id="scroll-hint" class="scroll-hint">
          ↓ Scroll to Climb Mountain &amp; Open Challenges ↓
        </div>

        <div id="challenges-popup-wrap" class="challenges-popup-wrap">
          <div class="challenges-popup">
            <div class="challenges-header">
              <div>
                <div style="font-size:11px; font-family:var(--font-mono); color:var(--gold-accent); letter-spacing:0.1em;">
                  CHALLENGES SECTION &bull; ZERO DISTRACTIONS
                </div>
                <h2>Your Active Challenges</h2>
              </div>
              <button id="scroll-top-btn" class="ext-link-btn">↑ View 3D Mountain</button>
            </div>

            <div class="challenges-grid">
              ${
                hasDsa
                  ? `
                <article class="challenge-card dsa">
                  <span class="course-badge dsa">Challenge 01 &bull; Java + Striver A2Z</span>
                  <h3 style="font-size:19px; font-weight:800;">DSA Mastery</h3>
                  <p style="font-size:13px; color:var(--text-secondary);">
                    Kunal Kushwaha Java DSA videos synced with Striver A2Z questions.
                    Direct free LeetCode &amp; GeeksforGeeks submission links.
                  </p>
                  <div class="progress-wrap">
                    <div class="progress-meta">
                      <span>${dsaStats.completedDays}/15 Days &bull; ${dsaStats.doneTasks}/${dsaStats.totalTasks} Qs</span>
                      <span>${dsaStats.pct}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill dsa" style="width:${dsaStats.pct}%"></div>
                    </div>
                  </div>
                  <button class="primary-btn btn-dsa" data-open-course="dsa" style="margin-top:auto;">
                    ${dsaStats.completedDays > 0 ? `Resume DSA Day ${state.activeDay.dsa}` : 'Start DSA Challenge'} &rarr;
                  </button>
                </article>
              `
                  : ''
              }

              ${
                hasFlutter
                  ? `
                <article class="challenge-card flutter">
                  <span class="course-badge flutter">Challenge 02 &bull; App Development</span>
                  <h3 style="font-size:19px; font-weight:800;">Flutter Development</h3>
                  <p style="font-size:13px; color:var(--text-secondary);">
                    Rivaan Ranawat 20-hr Dart &amp; Flutter course with exact timestamp jumps,
                    Flutter 3.24–3.29+ updates, practical problems, and Riverpod 2.
                  </p>
                  <div class="progress-wrap">
                    <div class="progress-meta">
                      <span>${flStats.completedDays}/15 Days &bull; ${flStats.doneTasks}/${flStats.totalTasks} Tasks</span>
                      <span>${flStats.pct}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill flutter" style="width:${flStats.pct}%"></div>
                    </div>
                  </div>
                  <button class="primary-btn btn-flutter" data-open-course="flutter" style="margin-top:auto;">
                    ${flStats.completedDays > 0 ? `Resume Flutter Day ${state.activeDay.flutter}` : 'Start Flutter Challenge'} &rarr;
                  </button>
                </article>
              `
                  : ''
              }
            </div>

            <div class="summit-cert-banner">
              <div>
                <strong style="color:var(--gold-accent); font-size:14px;">Summit Certificate: ${certGoalLabel}</strong>
                <div style="font-size:12px; color:var(--text-secondary);">
                  Logged in as ${user.name} (${user.email}) &bull; Sequential lock active
                </div>
              </div>
              <button id="edit-profile-inline" class="ext-link-btn">Edit Goal / Photo</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvasEl = document.getElementById('three-canvas');
    if (window.Focusly3D) {
      window.Focusly3D.init(canvasEl, user);
    }

    const popupWrap = document.getElementById('challenges-popup-wrap');
    const scrollHint = document.getElementById('scroll-hint');

    scrollHandler = function () {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (window.Focusly3D) {
        window.Focusly3D.setScrollProgress(progress);
      }

      if (progress > 0.32) {
        popupWrap.classList.add('visible');
        scrollHint.style.opacity = '0';
      } else {
        popupWrap.classList.remove('visible');
        scrollHint.style.opacity = '1';
      }
    };

    window.addEventListener('scroll', scrollHandler, { passive: true });
    window.scrollTo(0, 0);

    document.getElementById('scroll-top-btn').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('edit-profile-inline').addEventListener('click', () => {
      state.activeView = 'login';
      saveState();
      render();
    });

    mainEl.querySelectorAll('[data-open-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentVideoSeek = null;
        state.activeView = btn.dataset.openCourse;
        saveState();
        window.scrollTo(0, 0);
        render();
      });
    });
  }

  // ================= COURSE ARENA =================
  function renderCourse(courseId) {
    const course = FOCUSLY_DATA[courseId];
    const currentDayNum = state.activeDay[courseId] || 1;
    const dayObj = course.days.find((d) => d.day === currentDayNum) || course.days[0];
    const tab = state.sidebarTab[courseId] || 'sprint';

    const allTasksDone = dayObj.tasks.every((t) => state.checkedTasks[t.id]);
    const completedThisDay = isDayCompleted(courseId, dayObj.day);
    const nextDayExists = dayObj.day < course.days.length;

    mainEl.innerHTML = `
      <div class="workspace">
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

        <section class="lesson-main">
          ${tab === 'roadmap' ? renderRoadmapPanel(courseId) : renderDayWorkspace(courseId, dayObj, allTasksDone, completedThisDay, nextDayExists)}
        </section>
      </div>
    `;

    mainEl.querySelectorAll('[data-stab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sidebarTab[courseId] = btn.dataset.stab;
        saveState();
        renderCourse(courseId);
      });
    });

    mainEl.querySelectorAll('.lesson-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dayNum = Number(btn.dataset.day);
        if (btn.dataset.unlocked !== 'true') {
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

    mainEl.querySelectorAll('.task-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.checkedTasks[cb.dataset.taskId] = true;
        else delete state.checkedTasks[cb.dataset.taskId];
        saveState();
        renderCourse(courseId);
      });
    });

    const notesEl = document.getElementById('day-notes');
    if (notesEl) {
      notesEl.addEventListener('input', () => {
        state.notes[`${courseId}-${dayObj.day}`] = notesEl.value;
        saveState();
      });
    }

    const completeBtn = document.getElementById('complete-day-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        if (!isDayCompleted(courseId, dayObj.day)) {
          state.completedDays[courseId].push(dayObj.day);
        }
        if (nextDayExists) {
          state.activeDay[courseId] = dayObj.day + 1;
          currentVideoSeek = null;
          showToast(`Day ${dayObj.day} completed! Day ${dayObj.day + 1} unlocked.`);
        } else {
          showToast(`Congratulations! You completed the 15-Day ${courseId.toUpperCase()} Challenge!`);
        }
        saveState();
        renderCourse(courseId);
      });
    }
  }

  function renderDayWorkspace(courseId, dayObj, allTasksDone, completedThisDay, nextDayExists) {
    const embedUrl = buildEmbedUrl(dayObj, courseId);
    const noteVal = state.notes[`${courseId}-${dayObj.day}`] || '';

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
            ${courseId === 'dsa' ? 'DSA CHALLENGE' : 'FLUTTER CHALLENGE'} &bull; DAY ${dayObj.day} OF 15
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
          <div class="timestamp-chips">${timelineChips}</div>
          <div class="video-note-bar">
            <span>Distraction-free embedded player (no sidebar recommendations).</span>
            ${courseId === 'flutter' ? '<span>Click any timestamp chip to jump directly.</span>' : ''}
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
        <textarea id="day-notes" class="notes-area" placeholder="Write key takeaways or code snippets for Day ${dayObj.day}...">${noteVal}</textarea>
      </div>

      <div class="gate-bar">
        <div>
          <strong>Sequential Lock Gate</strong>
          <div style="font-size:13px; color:var(--text-secondary);">
            ${allTasksDone ? 'All tasks checked! Ready to unlock the next day.' : 'Check off all tasks above to unlock the next day.'}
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
                : '15-Day Challenge Completed ✓'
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
          <input
            id="roadmap-search"
            class="search-input"
            type="text"
            placeholder="Search topic or problem (e.g., Binary Search, DP, Two Sum, Graph)..."
            value="${state.roadmapQuery || ''}"
          />
          ${filtered
            .map(
              (s) => `
              <div class="step-card">
                <strong style="color:var(--dsa-accent); font-family:var(--font-mono);">${s.step}</strong>
                <h3 style="font-size:15px; margin:4px 0;">${s.title}</h3>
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
              <strong style="color:var(--flutter-accent); font-family:var(--font-mono);">${w.week}</strong>
              <h3 style="font-size:16px; margin:4px 0 6px;">${w.goal}</h3>
              <p style="font-size:13px; margin-bottom:10px;"><strong>App Idea:</strong> ${w.appIdea}</p>
              <ul style="padding-left:18px; font-size:13px; color:var(--text-secondary);">
                ${w.howToStart.map((step) => `<li style="margin-bottom:4px;">${step}</li>`).join('')}
              </ul>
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

  document.getElementById('nav-profile').addEventListener('click', () => {
    state.activeView = 'login';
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
          showToast('Focus session complete!');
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

  runIntro();
  render();
})();
