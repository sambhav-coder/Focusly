/* ============================================================================
   FOCUSLY · ai.js
   "Ask Focusly AI" assistant panel.

   Talks to the serverless endpoint at /api/ai which holds the provider key.
   No key ever ships to the browser. If the endpoint is not configured the
   panel degrades to a clear, honest message instead of a fake reply.
   ========================================================================== */
(function () {
  'use strict';

  const AI = {};
  const D = document;

  const SUGGESTIONS = {
    default: [
      'Explain big-O in plain language',
      'Give me a 20-minute study plan for today',
      'Why do I keep stalling after day 3?'
    ],
    dsa: [
      'What should I learn next in my DSA roadmap?',
      'Explain recursion with a small Java example',
      'How do I recognise a two-pointer problem?'
    ],
    flutter: [
      'What is the difference between StatelessWidget and StatefulWidget?',
      'Explain how futures and async/await work',
      'Suggest the next project for my skill level'
    ],
    sheet: [
      'Where do I start on the A2Z sheet?',
      'How should I attempt a hard problem?',
      'Give me a revision schedule for solved problems'
    ]
  };

  let ctx = { route: 'home', track: null, detail: null };
  let history = [];
  let busy = false;
  let els = null;

  /* ------------------------------------------------------------- helpers */
  function $(id) { return D.getElementById(id); }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  /** Small, safe markdown subset: code fences, inline code, bold, lists. */
  function renderRich(text) {
    let src = escapeHtml(text);
    const blocks = [];

    src = src.replace(/```([\s\S]*?)```/g, (_, code) => {
      blocks.push('<pre><code>' + code.replace(/^\w*\n/, '') + '</code></pre>');
      return '\u0000' + (blocks.length - 1) + '\u0000';
    });

    src = src
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^## (.*)$/gm, '<h3>$1</h3>');

    // simple unordered lists
    src = src.replace(/(?:^|\n)((?:[-*] .*(?:\n|$))+)/g, block => {
      const items = block.trim().split('\n')
        .map(l => '<li>' + l.replace(/^[-*] /, '') + '</li>').join('');
      return '\n<ul>' + items + '</ul>';
    });

    src = src.replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>');
    src = '<p>' + src + '</p>';
    src = src.replace(/<p><\/p>/g, '');
    src = src.replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[Number(i)]);
    return src;
  }

  function buildContext() {
    const s = FocuslyStore.getState();
    const parts = [];
    const g = window.FOCUSLY_GAMIFICATION;
    const roadmaps = window.FOCUSLY_ROADMAPS || {};

    if (ctx.detail) parts.push(ctx.detail);

    const tracks = (ctx.track && roadmaps[ctx.track]) ? [ctx.track]
      : ((s.user && s.user.goals) || ['dsa']);

    tracks.forEach(t => {
      const rm = roadmaps[t];
      if (!rm) return;
      const stats = g ? g.roadmapStats(s, t) : null;
      parts.push(rm.title + ': ' + (stats ? stats.done + '/' + stats.topics + ' topics (' + stats.pct + '%)' : ''));

      let nextPhase = null;
      (rm.phases || []).forEach(p => {
        if (!nextPhase && !(p.topics || []).every(tp => s.progress.topics[tp.id])) nextPhase = p;
      });
      if (nextPhase) parts.push('Current phase: ' + nextPhase.title);
    });

    if (ctx.track === 'dsa' && g) {
      const q = g.questionStats(s);
      parts.push('Striver A2Z problems solved: ' + q.solved + '/' + q.total);
    }
    if (ctx.track === 'flutter' && g) {
      parts.push('Lessons: ' + g.lessonStats(s).done + ', projects shipped: ' + g.projectStats(s).done);
    }

    if (g && g.quizStats) {
      const qs = g.quizStats(s);
      parts.push('Quizzes passed: ' + qs.passed + ' of ' + qs.taken + ' taken');
    }

    if (s.gamification) {
      parts.push('XP: ' + s.gamification.xp + ', current streak: ' +
        (s.gamification.streak.current || 0) + ' days');
    }

    if (s.user && s.user.goals && s.user.goals.length) {
      parts.push('Learner goals: ' + s.user.goals.map(t =>
        t === 'dsa' ? 'DSA with Java' : t === 'flutter' ? 'Flutter development' : t).join(', '));
    }

    parts.push('Name: ' + ((s.user && s.user.name) || 'a learner'));
    return parts.join(' | ');
  }

  function suggestions() {
    if (ctx.track === 'dsa') {
      return SUGGESTIONS[ctx.tab === 'sheet' ? 'sheet' : 'dsa'];
    }
    if (ctx.track === 'flutter') return SUGGESTIONS.flutter;
    return SUGGESTIONS.default;
  }

  /* --------------------------------------------------------------- render */
  function addMessage(role, html, isError) {
    const box = $('ai-messages');
    if (!box) return null;
    const el = D.createElement('div');
    el.className = 'ai-msg ai-msg--' + role + (isError ? ' is-error' : '');
    el.innerHTML = role === 'user'
      ? '<div class="ai-msg__bubble">' + escapeHtml(html) + '</div>'
      : '<div class="ai-msg__bubble">' + html + '</div>';
    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
    return el;
  }

  function setStatus(text) {
    const el = $('ai-status');
    if (el) el.textContent = text || '';
  }

  function renderSuggestions() {
    const box = $('ai-suggestions');
    if (!box) return;
    box.innerHTML = '';
    suggestions().forEach(s => {
      const b = D.createElement('button');
      b.type = 'button';
      b.className = 'ai-chip';
      b.textContent = s;
      b.addEventListener('click', () => {
        const input = $('ai-input');
        if (input) { input.value = s; input.focus(); }
      });
      box.appendChild(b);
    });
  }

  function updateContext() {
    const el = $('ai-context');
    if (el) el.textContent = buildContext();
    renderSuggestions();
  }

  /* ---------------------------------------------------------------- send */
  async function send(message) {
    if (busy) return;
    const trimmed = String(message || '').trim();
    if (!trimmed) return;

    addMessage('user', trimmed);
    history.push({ role: 'user', content: trimmed });
    if (history.length > 20) history = history.slice(-20);

    busy = true;
    const thinking = addMessage('assistant', '<span class="ai-typing" aria-label="Thinking"><i></i><i></i><i></i></span>');
    setStatus('Thinking…');

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          context: buildContext(),
          track: ctx.track || null,
          history: history.slice(0, -1)
        })
      });

      let data = null;
      try { data = await res.json(); } catch (e) { data = null; }

      if (thinking) thinking.remove();

      if (res.ok && data && data.reply) {
        history.push({ role: 'assistant', content: data.reply });
        addMessage('assistant', renderRich(data.reply));
        setStatus('');
      } else {
        const reason = (data && (data.error || data.message)) || '';
        addMessage('assistant', failureHtml(res.status, reason), true);
        setStatus('');
      }
    } catch (err) {
      if (thinking) thinking.remove();
      addMessage('assistant', failureHtml(0, ''), true);
      setStatus('');
    } finally {
      busy = false;
    }
  }

  function failureHtml(status, reason) {
    if (status === 429) {
      return '<b>Slow down a moment.</b><p>Too many requests right now — try again in a minute.</p>';
    }
    if (status === 400) {
      return '<b>That question did not go through.</b><p>' + escapeHtml(reason || 'Please rephrase it.') + '</p>';
    }
    if (status === 503 || status === 501) {
      return '<b>The assistant is not configured on this deployment.</b>' +
        '<p>The site owner needs to add an <code>OPENAI_API_KEY</code> or <code>GEMINI_API_KEY</code> ' +
        'environment variable to the <code>/api/ai</code> serverless function. ' +
        'Nothing was sent, and no answer was invented.</p>';
    }
    if (status === 402) {
      return '<b>The AI provider rejected the request.</b><p>Check the API key and billing on the server.</p>';
    }
    return '<b>Could not reach the assistant.</b>' +
      '<p>Check your connection and try again. Focusly will never make up an answer for you.</p>';
  }

  /* ---------------------------------------------------------------- open */
  function open() {
    const panel = $('ai-panel');
    const fab = $('ai-fab');
    if (!panel) return;
    panel.hidden = false;
    if (fab) { fab.hidden = true; fab.setAttribute('aria-expanded', 'true'); }
    D.body.classList.add('ai-open');
    updateContext();
    if (!$('ai-messages').childElementCount) {
      const me = (FocuslyStore.getState().user || {}).name;
      addMessage('assistant',
        '<b>Hi' + (me ? ', ' + escapeHtml(me) : '') + '.</b>' +
        '<p>I can explain concepts from your roadmap, suggest what to study next, or help you ' +
        'work through a problem. I only know what your Focusly progress shows and what you tell me.</p>');
    }
    const input = $('ai-input');
    if (input) setTimeout(() => input.focus(), 60);
  }

  function close() {
    const panel = $('ai-panel');
    const fab = $('ai-fab');
    if (panel) panel.hidden = true;
    if (fab) { fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); }
    D.body.classList.remove('ai-open');
  }

  /* --------------------------------------------------------------- init */
  AI.init = function () {
    els = {
      fab: $('ai-fab'),
      panel: $('ai-panel'),
      form: $('ai-form'),
      input: $('ai-input'),
      close: $('ai-close'),
      clear: $('ai-clear')
    };
    if (!els.panel) return;

    els.fab && els.fab.addEventListener('click', open);
    els.close && els.close.addEventListener('click', close);
    els.clear && els.clear.addEventListener('click', () => {
      history = [];
      const box = $('ai-messages');
      if (box) box.innerHTML = '';
      updateContext();
      setStatus('Conversation cleared.');
    });

    els.form && els.form.addEventListener('submit', e => {
      e.preventDefault();
      const v = els.input.value;
      els.input.value = '';
      els.input.style.height = 'auto';
      send(v);
    });

    els.input && els.input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        els.form.requestSubmit();
      }
      if (e.key === 'Escape') close();
    });

    els.input && els.input.addEventListener('input', () => {
      els.input.style.height = 'auto';
      els.input.style.height = Math.min(els.input.scrollHeight, 140) + 'px';
    });

    updateContext();
  };

  /** Called by the router whenever the view changes. */
  AI.setContext = function (next) {
    ctx = Object.assign({ route: 'home', track: null, detail: null, tab: null }, next || {});
    updateContext();
  };

  AI.open = open;
  AI.close = close;
  AI.isOpen = function () { const p = $('ai-panel'); return !!p && !p.hidden; };

  window.FocuslyAI = AI;
})();
