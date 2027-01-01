/* ============================================================================
   FOCUSLY · ai.js
   Reusable Context-Aware Focusly AI Assistant
   Placements:
     1. Flutter Theory / PDF Viewer
     2. Flutter Learning Room
     3. DSA Learning Room
   Talks to /api/ai (server-side @google/genai + 3-tier model routing).
   Chat history stays in client-side session memory only.
   ========================================================================== */
(function () {
  'use strict';

  const AI = {};
  const D = document;

  const SUGGESTIONS = {
    'flutter-theory': [
      'Summarize this topic in 5 key bullet points',
      'Explain the core code example line by line',
      'What common mistakes should I avoid here?'
    ],
    'flutter-room': [
      'Explain this Flutter/Dart concept simply',
      'Walk me through a practical example for this topic',
      'How do I debug common errors in this topic?'
    ],
    'dsa-room': [
      'Give me a hint without spoiling the full solution',
      'Explain the optimal time and space complexity',
      'What edge cases should I test for this problem?'
    ],
    default: [
      'Explain this concept step by step',
      'Give me a concise example',
      'What should I focus on next?'
    ]
  };

  let ctx = { route: 'default', track: null };
  let history = [];
  let lastUserMessage = '';
  let busy = false;
  let openState = false;
  let minimizedState = false;
  let expandedState = false;
  let panelEl = null;

  function $(id) { return D.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderRich(text) {
    let src = esc(text);
    const blocks = [];

    src = src.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      const idx = blocks.length;
      const cleanCode = code.trim();
      blocks.push(
        '<div class="fl-ai-code-wrap">' +
        '  <div class="fl-ai-code-head"><span>' + esc(lang || 'code') + '</span><button type="button" class="fl-ai-copy-btn" data-copy-idx="' + idx + '">Copy</button></div>' +
        '  <pre class="fl-ai-pre"><code>' + cleanCode + '</code></pre>' +
        '</div>'
      );
      return '\u0000' + idx + '\u0000';
    });

    src = src
      .replace(/`([^`\n]+)`/g, '<code class="fl-ai-inline-code">$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^## (.*)$/gm, '<h3>$1</h3>');

    src = src.replace(/(?:^|\n)((?:[-*] .*(?:\n|$))+)/g, function (block) {
      const items = block.trim().split('\n')
        .map(function (l) { return '<li>' + l.replace(/^[-*] /, '') + '</li>'; }).join('');
      return '\n<ul>' + items + '</ul>';
    });

    src = src.replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>');
    src = '<p>' + src + '</p>';
    src = src.replace(/<p><\/p>/g, '');
    src = src.replace(/\u0000(\d+)\u0000/g, function (_, i) { return blocks[Number(i)]; });
    return src;
  }

  function buildContextString() {
    const parts = [];
    if (ctx.location) parts.push('Location: ' + ctx.location);
    if (ctx.track) parts.push('Track: ' + ctx.track.toUpperCase());
    if (ctx.module) parts.push('Module: ' + ctx.module);
    if (ctx.section) parts.push('Section: ' + ctx.section);
    if (ctx.subsection) parts.push('Subsection: ' + ctx.subsection);
    if (ctx.topic) parts.push('Topic/Problem: ' + ctx.topic);
    if (ctx.itemType) parts.push('Item Type: ' + ctx.itemType);
    if (ctx.videoTitle) parts.push('Video Title: ' + ctx.videoTitle);
    if (ctx.segment) parts.push('Segment: ' + ctx.segment);
    if (ctx.docUrl) parts.push('Official Docs: ' + ctx.docUrl);
    if (ctx.theoryExcerpt) parts.push('Theory Excerpt: ' + ctx.theoryExcerpt);
    if (ctx.problemStatement) parts.push('Problem Context: ' + ctx.problemStatement);
    return parts.join('\n').slice(0, 2100);
  }

  function ensurePanel() {
    if (panelEl) return panelEl;
    panelEl = D.createElement('aside');
    panelEl.id = 'fl-ai-panel';
    panelEl.className = 'fl-ai-panel';
    panelEl.setAttribute('role', 'dialog');
    panelEl.setAttribute('aria-label', 'Focusly AI Assistant');
    panelEl.hidden = true;

    panelEl.innerHTML =
      '<header class="fl-ai-head">' +
      '  <div class="fl-ai-title-wrap">' +
      '    <span class="fl-ai-dot" aria-hidden="true"></span>' +
      '    <div><strong>FOCUSLY AI</strong><span class="fl-ai-ctx-badge" id="fl-ai-ctx-badge">Study Tutor</span></div>' +
      '  </div>' +
      '  <div class="fl-ai-head-actions">' +
      '    <button type="button" class="fl-ai-icon-btn" id="fl-ai-clear" title="Clear conversation">Clear</button>' +
      '    <button type="button" class="fl-ai-icon-btn" id="fl-ai-expand" title="Expand / Compact">Expand</button>' +
      '    <button type="button" class="fl-ai-icon-btn" id="fl-ai-min" title="Minimize">_</button>' +
      '    <button type="button" class="fl-ai-icon-btn" id="fl-ai-close" title="Close">✕</button>' +
      '  </div>' +
      '</header>' +
      '<div class="fl-ai-body" id="fl-ai-body">' +
      '  <div class="fl-ai-messages" id="fl-ai-messages"></div>' +
      '  <div class="fl-ai-suggestions" id="fl-ai-suggestions"></div>' +
      '  <div class="fl-ai-status" id="fl-ai-status"></div>' +
      '  <form class="fl-ai-form" id="fl-ai-form">' +
      '    <textarea id="fl-ai-input" class="fl-ai-input" rows="2" placeholder="Ask about this topic, code, or problem…"></textarea>' +
      '    <div class="fl-ai-form-actions">' +
      '      <button type="button" class="btn btn--mini" id="fl-ai-retry" hidden>Retry</button>' +
      '      <button type="submit" class="btn btn--mini btn--primary" id="fl-ai-send">Ask AI</button>' +
      '    </div>' +
      '  </form>' +
      '</div>';

    D.body.appendChild(panelEl);

    panelEl.querySelector('#fl-ai-close').addEventListener('click', AI.close);
    panelEl.querySelector('#fl-ai-min').addEventListener('click', function () {
      minimizedState = !minimizedState;
      panelEl.classList.toggle('is-minimized', minimizedState);
      panelEl.querySelector('#fl-ai-min').textContent = minimizedState ? '▢' : '_';
    });
    panelEl.querySelector('#fl-ai-expand').addEventListener('click', function () {
      expandedState = !expandedState;
      minimizedState = false;
      panelEl.classList.remove('is-minimized');
      panelEl.classList.toggle('is-expanded', expandedState);
      panelEl.querySelector('#fl-ai-expand').textContent = expandedState ? 'Compact' : 'Expand';
    });
    panelEl.querySelector('#fl-ai-clear').addEventListener('click', function () {
      history = [];
      lastUserMessage = '';
      const msgs = $('fl-ai-messages');
      if (msgs) msgs.innerHTML = '';
      renderWelcomeBubble();
      const retryBtn = $('fl-ai-retry');
      if (retryBtn) retryBtn.hidden = true;
    });
    panelEl.querySelector('#fl-ai-retry').addEventListener('click', function () {
      if (lastUserMessage && !busy) send(lastUserMessage);
    });
    panelEl.querySelector('#fl-ai-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const inp = $('fl-ai-input');
      if (!inp) return;
      const val = inp.value.trim();
      if (!val || busy) return;
      inp.value = '';
      send(val);
    });
    panelEl.querySelector('#fl-ai-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        panelEl.querySelector('#fl-ai-form').dispatchEvent(new Event('submit'));
      }
    });
    panelEl.addEventListener('click', function (e) {
      const copyBtn = e.target.closest('.fl-ai-copy-btn');
      if (!copyBtn) return;
      const wrap = copyBtn.closest('.fl-ai-code-wrap');
      const codeEl = wrap && wrap.querySelector('code');
      if (codeEl && navigator.clipboard) {
        navigator.clipboard.writeText(codeEl.textContent || '').then(function () {
          copyBtn.textContent = 'Copied ✓';
          setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1400);
        }).catch(function () {});
      }
    });

    renderWelcomeBubble();
    return panelEl;
  }

  function renderWelcomeBubble() {
    const box = $('fl-ai-messages');
    if (!box || box.children.length) return;
    const topicLabel = ctx.topic ? (' on <strong>' + esc(ctx.topic) + '</strong>') : '';
    addMessage('assistant', '<p>Hi! I am <strong>Focusly AI</strong>. Ask me anything' + topicLabel + ' — concepts, code walkthroughs, debugging, or complexity.</p>');
  }

  function addMessage(role, htmlOrText, isError) {
    const box = $('fl-ai-messages');
    if (!box) return null;
    const el = D.createElement('div');
    el.className = 'fl-ai-msg fl-ai-msg--' + role + (isError ? ' is-error' : '');
    el.innerHTML = '<div class="fl-ai-bubble">' + (role === 'user' ? esc(htmlOrText) : htmlOrText) + '</div>';
    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
    return el;
  }

  function renderSuggestions() {
    const box = $('fl-ai-suggestions');
    if (!box) return;
    const list = SUGGESTIONS[ctx.route] || SUGGESTIONS.default;
    box.innerHTML = '';
    list.forEach(function (qText) {
      const b = D.createElement('button');
      b.type = 'button';
      b.className = 'fl-ai-chip';
      b.textContent = qText;
      b.addEventListener('click', function () {
        if (!busy) send(qText);
      });
      box.appendChild(b);
    });
  }

  async function send(message) {
    if (busy) return;
    const trimmed = String(message || '').trim();
    if (!trimmed) return;
    lastUserMessage = trimmed;
    busy = true;

    const retryBtn = $('fl-ai-retry');
    if (retryBtn) retryBtn.hidden = true;

    addMessage('user', trimmed);
    history.push({ role: 'user', content: trimmed });
    if (history.length > 16) history = history.slice(-16);

    const thinking = addMessage('assistant', '<span class="fl-ai-typing">Thinking…</span>');
    const statusEl = $('fl-ai-status');
    if (statusEl) statusEl.textContent = 'Routing to optimal Gemini model…';

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (window.FocuslyCloud && FocuslyCloud.getSession) {
        const session = await FocuslyCloud.getSession().catch(function () { return null; });
        if (session && session.access_token) {
          headers.Authorization = 'Bearer ' + session.access_token;
        }
      }

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          message: trimmed,
          context: buildContextString(),
          track: ctx.track || null,
          history: history.slice(0, -1)
        })
      });

      const data = await res.json().catch(function () { return {}; });
      if (thinking) thinking.remove();

      if (res.ok && data && data.reply) {
        history.push({ role: 'assistant', content: data.reply });
        addMessage('assistant', renderRich(data.reply));
        if (statusEl) {
          const m = data.meta;
          statusEl.textContent = m ? ('Tier ' + m.tier + ' · ' + m.model + ' · ' + m.latencyMs + 'ms') : '';
        }
      } else {
        addMessage('assistant', '<p>' + esc(data.error || 'Focusly AI is temporarily unavailable.') + '</p>', true);
        if (retryBtn) retryBtn.hidden = false;
        if (statusEl) statusEl.textContent = '';
      }
    } catch (_) {
      if (thinking) thinking.remove();
      addMessage('assistant', '<p>Network error reaching Focusly AI. Please retry.</p>', true);
      if (retryBtn) retryBtn.hidden = false;
      if (statusEl) statusEl.textContent = '';
    } finally {
      busy = false;
    }
  }

  AI.setContext = function (nextCtx) {
    ctx = Object.assign({ route: 'default', track: null }, nextCtx || {});
    const badge = $('fl-ai-ctx-badge');
    if (badge) badge.textContent = ctx.topic || ctx.location || 'Study Tutor';
    renderSuggestions();
  };

  AI.open = function (nextCtx) {
    if (nextCtx) AI.setContext(nextCtx);
    const p = ensurePanel();
    p.hidden = false;
    openState = true;
    minimizedState = false;
    p.classList.remove('is-minimized');
    const badge = $('fl-ai-ctx-badge');
    if (badge) badge.textContent = ctx.topic || ctx.location || 'Study Tutor';
    renderSuggestions();
    const inp = $('fl-ai-input');
    if (inp) setTimeout(function () { inp.focus(); }, 40);
  };

  AI.close = function () {
    if (panelEl) panelEl.hidden = true;
    openState = false;
  };

  AI.isOpen = function () {
    return openState;
  };

  window.FocuslyAI = AI;
}());
