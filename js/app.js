import { CORE_TRACKS } from './data/tracks-core.js';
import { BACKEND_TRACKS } from './data/tracks-backend.js';
import { DEVOPS_TRACKS } from './data/tracks-devops.js';
import { PHASE1_EXTRA_TOPICS } from './data/tracks-phase1-extra.js';
import { PHASE2_EXTRA_TOPICS } from './data/tracks-phase2-extra.js';
import { PHASE34_EXTRA_TOPICS } from './data/tracks-phase34-extra.js';
import { PROJECT_STAGES } from './data/projects.js';
import { renderAnimationFrame } from './animations.js';

const EXTRA_BY_TRACK = {
  ...PHASE1_EXTRA_TOPICS,
  ...PHASE2_EXTRA_TOPICS,
  ...PHASE34_EXTRA_TOPICS
};

const ALL_TRACKS = [...CORE_TRACKS, ...BACKEND_TRACKS, ...DEVOPS_TRACKS].map(track => ({
  ...track,
  topics: [...track.topics, ...(EXTRA_BY_TRACK[track.id] || [])]
}));
const ALL_TOPICS = ALL_TRACKS.flatMap(t => t.topics.map((topic, idx) => ({ ...topic, trackId: t.id, trackTitle: t.title, trackColor: t.color, order: idx + 1 })));

const STORAGE_KEY = 'javaverse_state_v1';

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
      projectTasks: Array.isArray(parsed.projectTasks) ? parsed.projectTasks : []
    };
  } catch {
    return { completedTopics: [], quizAnswers: {}, projectTasks: [] };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

const appState = loadState();

// Navigation & Animation runtime state
const ui = {
  view: 'home',          // home | track | topic | projects | roadmap
  trackId: null,
  topicId: null,
  pillarTab: 'importance',
  phaseFilter: 'all',
  projectStage: 1,
  animStep: 0,
  animPlaying: true,
  animSpeed: 1,
  animTimer: null,
  expandedTrack: 'java',
  showPracticeSol: false
};

const contentEl = document.getElementById('appContent');
const sidebarNavEl = document.getElementById('sidebarNav');
const breadcrumbsEl = document.getElementById('breadcrumbs');
const sidebarEl = document.getElementById('sidebar');
const backdropEl = document.getElementById('sidebarBackdrop');
const toastEl = document.getElementById('toast');
const searchInputEl = document.getElementById('globalSearch');
const searchModalEl = document.getElementById('searchModal');
const searchResultsEl = document.getElementById('searchResults');

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function stopAnim() {
  if (ui.animTimer) {
    clearInterval(ui.animTimer);
    ui.animTimer = null;
  }
}

function getActiveAnimation() {
  if (ui.view === 'topic') {
    const topic = findTopic(ui.trackId, ui.topicId);
    return topic ? topic.animation : null;
  }
  if (ui.view === 'projects') {
    const stage = PROJECT_STAGES.find(s => s.stage === ui.projectStage);
    return stage ? stage.animation : null;
  }
  return null;
}

function startAnimLoop() {
  stopAnim();
  const anim = getActiveAnimation();
  if (!anim || !anim.steps || anim.steps.length <= 1 || !ui.animPlaying) return;
  const delay = Math.round(3200 / ui.animSpeed);
  ui.animTimer = setInterval(() => {
    ui.animStep = (ui.animStep + 1) % anim.steps.length;
    updateAnimStageDom();
  }, delay);
}

function updateAnimStageDom() {
  const anim = getActiveAnimation();
  if (!anim) return;
  const wrap = document.getElementById('animCanvasWrap');
  const capText = document.getElementById('animCaptionText');
  const stepBadge = document.getElementById('animStepBadge');
  const dotsWrap = document.getElementById('animDots');
  if (wrap) wrap.innerHTML = renderAnimationFrame(anim, ui.animStep);
  if (capText) capText.textContent = anim.steps[ui.animStep]?.caption || '';
  if (stepBadge) stepBadge.textContent = `Step ${ui.animStep + 1} / ${anim.steps.length}`;
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.anim-dot-btn').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === ui.animStep);
    });
  }
}

function findTrack(trackId) {
  return ALL_TRACKS.find(t => t.id === trackId);
}

function findTopic(trackId, topicId) {
  const track = findTrack(trackId);
  return track ? track.topics.find(tp => tp.id === topicId) : null;
}

function countTrackDone(track) {
  return track.topics.filter(tp => appState.completedTopics.includes(tp.id)).length;
}

function navigate(next) {
  stopAnim();
  Object.assign(ui, next);
  if (next.view === 'topic' || next.view === 'projects') {
    ui.animStep = 0;
    ui.animPlaying = true;
    ui.showPracticeSol = false;
  }
  if (next.trackId) ui.expandedTrack = next.trackId;
  sidebarEl.classList.remove('open');
  backdropEl.classList.remove('open');
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSidebar() {
  const doneCount = appState.completedTopics.length;
  const totalCount = ALL_TOPICS.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  document.getElementById('sidebarProgressPct').textContent = `${pct}%`;
  document.getElementById('sidebarProgressFill').style.width = `${pct}%`;
  document.getElementById('sidebarProgressText').textContent = `${doneCount} / ${totalCount} topics completed`;

  const phases = [
    { label: 'Workspace', items: null },
    { label: 'Phase 1 · Foundation', num: 1 },
    { label: 'Phase 2 · Data & Backend', num: 2 },
    { label: 'Phase 3 · Distributed Systems', num: 3 },
    { label: 'Phase 4 · Cloud & DevOps', num: 4 }
  ];

  let html = `
    <div class="nav-section-label">Workspace</div>
    <button class="nav-item ${ui.view === 'home' ? 'active' : ''}" data-nav="home">
      <span>🏠</span><span class="nav-item-title">Overview & Tracks</span>
    </button>
    <button class="nav-item ${ui.view === 'roadmap' ? 'active' : ''}" data-nav="roadmap">
      <span>🗺️</span><span class="nav-item-title">Learning Roadmap</span>
    </button>
    <button class="nav-item ${ui.view === 'projects' ? 'active' : ''}" data-nav="projects">
      <span>🏗️</span><span class="nav-item-title">ShopStream Lab</span>
      <span class="nav-badge">6 Stages</span>
    </button>`;

  phases.filter(p => p.num).forEach(phase => {
    html += `<div class="nav-section-label">${esc(phase.label)}</div>`;
    ALL_TRACKS.filter(t => t.phaseNum === phase.num).forEach(track => {
      const done = countTrackDone(track);
      const isTrackActive = (ui.view === 'track' || ui.view === 'topic') && ui.trackId === track.id;
      const isExpanded = ui.expandedTrack === track.id || isTrackActive;
      html += `
        <button class="nav-item ${isTrackActive && ui.view === 'track' ? 'active' : ''}" data-track="${track.id}">
          <span class="nav-dot" style="background:${track.color}"></span>
          <span class="nav-item-title">${esc(track.shortTitle)}</span>
          <span class="nav-badge">${done}/${track.topics.length}</span>
        </button>`;
      if (isExpanded) {
        html += `<div class="nav-topic-list">`;
        track.topics.forEach(tp => {
          const isDone = appState.completedTopics.includes(tp.id);
          const isCur = ui.view === 'topic' && ui.topicId === tp.id;
          html += `
            <button class="nav-topic-btn ${isCur ? 'active' : ''} ${isDone ? 'done' : ''}" data-open-topic="${track.id}:${tp.id}">
              <span class="check-dot">${isDone ? '✓' : ''}</span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(tp.title)}</span>
            </button>`;
        });
        html += `</div>`;
      }
    });
  });

  sidebarNavEl.innerHTML = html;
}

function renderBreadcrumbs() {
  if (ui.view === 'home') {
    breadcrumbsEl.innerHTML = `<span class="crumb-current">JavaVerse Dashboard</span>`;
    return;
  }
  if (ui.view === 'roadmap') {
    breadcrumbsEl.innerHTML = `<button data-nav="home">Home</button> <span>/</span> <span class="crumb-current">Learning Roadmap</span>`;
    return;
  }
  if (ui.view === 'projects') {
    const st = PROJECT_STAGES.find(s => s.stage === ui.projectStage);
    breadcrumbsEl.innerHTML = `<button data-nav="home">Home</button> <span>/</span> <button data-nav="projects">ShopStream Lab</button> <span>/</span> <span class="crumb-current">Stage ${st.stage}: ${esc(st.badge)}</span>`;
    return;
  }
  const track = findTrack(ui.trackId);
  if (ui.view === 'track' && track) {
    breadcrumbsEl.innerHTML = `<button data-nav="home">Home</button> <span>/</span> <span class="crumb-current">${esc(track.title)}</span>`;
    return;
  }
  const topic = findTopic(ui.trackId, ui.topicId);
  if (ui.view === 'topic' && track && topic) {
    breadcrumbsEl.innerHTML = `
      <button data-nav="home">Home</button> <span>/</span>
      <button data-track="${track.id}">${esc(track.shortTitle)}</button> <span>/</span>
      <span class="crumb-current">${esc(topic.title)}</span>`;
  }
}

function renderAnimPlayerHtml(anim) {
  if (!anim) return '';
  const step = anim.steps[ui.animStep] || anim.steps[0];
  const dots = anim.steps.map((_, i) => `<button class="anim-dot-btn ${i === ui.animStep ? 'active' : ''}" data-anim-dot="${i}" aria-label="Go to step ${i + 1}"></button>`).join('');
  return `
    <section class="anim-stage-card" aria-label="Interactive animation">
      <div class="anim-stage-header">
        <div class="anim-stage-title">
          <span class="live-dot"></span>
          <span>${esc(anim.title)}</span>
        </div>
        <span class="mini-tag">Interactive Animation</span>
      </div>
      <div class="anim-canvas-wrap" id="animCanvasWrap">
        ${renderAnimationFrame(anim, ui.animStep)}
      </div>
      <div class="anim-caption-bar">
        <span class="anim-step-badge" id="animStepBadge">Step ${ui.animStep + 1} / ${anim.steps.length}</span>
        <div class="anim-caption-text" id="animCaptionText">${esc(step.caption)}</div>
      </div>
      <div class="anim-controls">
        <div class="anim-ctrl-group">
          <button class="btn btn-secondary btn-sm" id="animPrevBtn" title="Previous step">◀ Prev</button>
          <button class="btn btn-primary btn-sm" id="animPlayBtn">${ui.animPlaying ? '⏸ Pause' : '▶ Play'}</button>
          <button class="btn btn-secondary btn-sm" id="animNextBtn" title="Next step">Next ▶</button>
          <button class="btn btn-ghost btn-sm" id="animResetBtn" title="Restart">↺ Reset</button>
        </div>
        <div class="anim-dots" id="animDots">${dots}</div>
        <div class="anim-ctrl-group">
          <label for="animSpeedSel" style="font-size:12px;color:var(--text-muted)">Speed</label>
          <select id="animSpeedSel" class="speed-select">
            <option value="0.5" ${ui.animSpeed === 0.5 ? 'selected' : ''}>0.5×</option>
            <option value="1" ${ui.animSpeed === 1 ? 'selected' : ''}>1×</option>
            <option value="2" ${ui.animSpeed === 2 ? 'selected' : ''}>2×</option>
          </select>
        </div>
      </div>
    </section>`;
}

function renderHome() {
  const totalTasks = PROJECT_STAGES.reduce((acc, s) => acc + s.tasks.length, 0);
  const doneTasks = appState.projectTasks.length;
  const filteredTracks = ui.phaseFilter === 'all'
    ? ALL_TRACKS
    : ALL_TRACKS.filter(t => String(t.phaseNum) === ui.phaseFilter);

  const cardsHtml = filteredTracks.map(t => {
    const done = countTrackDone(t);
    const pct = Math.round((done / t.topics.length) * 100);
    return `
      <article class="track-card" style="--card-accent:${t.color}" data-track="${t.id}">
        <div class="track-card-top">
          <div class="track-icon-box">${t.icon}</div>
          <span class="phase-tag">${esc(t.phase)}</span>
        </div>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.description)}</p>
        <div class="progress-bar-track" style="height:5px">
          <div class="progress-bar-fill" style="width:${pct}%;background:${t.color}"></div>
        </div>
        <div class="track-card-meta">
          <span>${t.topics.length} animated lessons</span>
          <strong>${done}/${t.topics.length} done</strong>
        </div>
      </article>`;
  }).join('');

  return `
    <section class="hero">
      <div class="hero-eyebrow">✨ Interactive Animated Learning Platform</div>
      <h1>Learn <span class="grad">Java → Spring → Kafka → Kubernetes → AWS</span> from Scratch</h1>
      <p>Every topic is explained visually with interactive step-by-step animations, real production code examples, exact trade-offs (when to use & when to avoid), quizzes, and a 6-stage project growing from a mini CLI app to a cloud-native capstone.</p>
      <div class="hero-actions">
        <button class="btn btn-primary" data-open-topic="java:java-jvm">Start from Java Basics ▶</button>
        <button class="btn btn-secondary" data-nav="projects">Open ShopStream Project Lab</button>
        <button class="btn btn-ghost" data-nav="roadmap">View Full Roadmap</button>
      </div>
      <div class="hero-stats">
        <div class="stat-card"><div class="stat-val">${ALL_TRACKS.length}</div><div class="stat-label">Dedicated Tech Tracks</div></div>
        <div class="stat-card"><div class="stat-val">${ALL_TOPICS.length}</div><div class="stat-label">Animated Topic Lessons</div></div>
        <div class="stat-card"><div class="stat-val">6</div><div class="stat-label">Project Stages (Mini → Prod)</div></div>
        <div class="stat-card"><div class="stat-val">${doneTasks}/${totalTasks}</div><div class="stat-label">Project Tasks Checked</div></div>
      </div>
    </section>

    <div class="pillar-strip">
      <div class="pillar-mini"><strong>1. Importance</strong><span>Why this tech matters in industry</span></div>
      <div class="pillar-mini"><strong>2. Why It Is Used</strong><span>The real pain point it solves</span></div>
      <div class="pillar-mini"><strong>3. Where It Is Used</strong><span>Real systems at scale</span></div>
      <div class="pillar-mini"><strong>4. How To Use</strong><span>Annotated Java / YAML / SQL code</span></div>
      <div class="pillar-mini"><strong>5. Conditions</strong><span>When to use vs avoid + alternatives</span></div>
    </div>

    <div class="phase-progress-grid">
      ${[
        { num: 1, name: 'Phase 1 · Core & DSA', color: '#fb923c' },
        { num: 2, name: 'Phase 2 · DB, Spring & REST', color: '#34d399' },
        { num: 3, name: 'Phase 3 · Microservices & Kafka', color: '#a78bfa' },
        { num: 4, name: 'Phase 4 · Docker, K8s, CI/CD & AWS', color: '#38bdf8' }
      ].map(ph => {
        const phTracks = ALL_TRACKS.filter(t => t.phaseNum === ph.num);
        const total = phTracks.reduce((a, t) => a + t.topics.length, 0);
        const done = phTracks.reduce((a, t) => a + countTrackDone(t), 0);
        const pct = total ? Math.round((done / total) * 100) : 0;
        return `
          <div class="phase-prog-card" data-phase="${ph.num}">
            <div class="phase-prog-top"><span>${done}/${total} topics</span><strong style="color:${ph.color}">${pct}%</strong></div>
            <div class="phase-prog-title">${ph.name}</div>
            <div class="progress-bar-track" style="height:5px"><div class="progress-bar-fill" style="width:${pct}%;background:${ph.color}"></div></div>
          </div>`;
      }).join('')}
    </div>

    <div class="section-head">
      <div>
        <h2>Explore Technology Tracks</h2>
        <p>Pick any technology to learn separately with animations, or follow Phase 1 → Phase 4 step by step.</p>
      </div>
    </div>

    <div class="filter-row">
      ${[
        ['all', 'All Tracks'],
        ['1', 'Phase 1: Core & DSA'],
        ['2', 'Phase 2: Spring, REST & DB'],
        ['3', 'Phase 3: Microservices & Kafka'],
        ['4', 'Phase 4: Docker, K8s, CI/CD & AWS']
      ].map(([val, label]) => `<button class="pill-btn ${ui.phaseFilter === val ? 'active' : ''}" data-phase="${val}">${label}</button>`).join('')}
    </div>

    <section class="track-grid">${cardsHtml}</section>
  `;
}

function renderTrackView() {
  const track = findTrack(ui.trackId);
  if (!track) return renderHome();
  const done = countTrackDone(track);
  const pct = Math.round((done / track.topics.length) * 100);

  const listHtml = track.topics.map((tp, idx) => {
    const isDone = appState.completedTopics.includes(tp.id);
    return `
      <div class="topic-row-card ${isDone ? 'done' : ''}" data-open-topic="${track.id}:${tp.id}">
        <div class="topic-num">${isDone ? '✓' : idx + 1}</div>
        <div class="topic-row-body">
          <h3>${esc(tp.title)}</h3>
          <p>${esc(tp.summary)}</p>
        </div>
        <div class="topic-row-tags">
          <span class="mini-tag level-${tp.level.toLowerCase()}">${esc(tp.level)}</span>
          <span class="mini-tag">${esc(tp.duration)}</span>
          <span class="mini-tag">▶ Animated</span>
        </div>
      </div>`;
  }).join('');

  return `
    <section class="track-hero" style="border-top: 3px solid ${track.color}">
      <div class="track-hero-top">
        <div>
          <span class="phase-tag">${esc(track.phase)}</span>
          <h1>${track.icon} ${esc(track.title)}</h1>
          <p>${esc(track.description)}</p>
        </div>
        <button class="btn btn-primary" data-open-topic="${track.id}:${track.topics[0].id}">Start First Lesson ▶</button>
      </div>
      <div style="margin-top:18px">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--text-secondary);margin-bottom:6px">
          <span>Track Progress</span><strong>${done} / ${track.topics.length} (${pct}%)</strong>
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%;background:${track.color}"></div></div>
      </div>
    </section>

    <div class="section-head">
      <div>
        <h2>Step-by-Step Topics</h2>
        <p>Each lesson includes a live interactive animation, 5-pillar breakdown, code example, and quiz.</p>
      </div>
    </div>

    <div class="topic-list-grid">${listHtml}</div>
  `;
}

function renderPillarContent(topic) {
  const p = topic.pillars;
  if (ui.pillarTab === 'importance') {
    return `
      <h3>🎯 Importance — Why This Matters</h3>
      <p>${esc(p.importance)}</p>
      <div class="callout" style="margin:14px 0 0">
        <div><strong>Key Takeaway for Learners</strong><p>Focus on the animation above first so you build a mental model before memorizing syntax or annotations.</p></div>
      </div>`;
  }
  if (ui.pillarTab === 'why') {
    return `
      <h3>❓ Why It Is Used — The Problem It Solves</h3>
      <p>${esc(p.why)}</p>`;
  }
  if (ui.pillarTab === 'where') {
    return `
      <h3>🌍 Where It Is Used — Real-World Systems</h3>
      <ul class="bullet-list">${p.where.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
  }
  if (ui.pillarTab === 'how') {
    return `
      <h3>💻 How To Use — Proper Example</h3>
      <p>${esc(p.how.intro)}</p>
      <div class="code-box">
        <div class="code-box-head">
          <span>${esc(p.how.file)} · ${esc(p.how.lang)}</span>
          <button class="copy-btn" data-copy-id="lessonCode">Copy Code</button>
        </div>
        <pre id="lessonCode"><code>${esc(p.how.code)}</code></pre>
      </div>`;
  }
  return `
    <h3>⚖️ What Conditions It Is Used — Trade-Offs</h3>
    <div class="two-col">
      <div class="condition-card use">
        <h4>✓ Use When</h4>
        <ul class="bullet-list">${p.conditions.useWhen.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="condition-card avoid">
        <h4>✕ Avoid / Watch Out When</h4>
        <ul class="bullet-list">${p.conditions.avoidWhen.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>
    <p style="margin-top:14px;font-size:13.5px"><strong>Alternatives to compare:</strong> ${esc(p.conditions.alternatives)}</p>`;
}

function renderTopicView() {
  const track = findTrack(ui.trackId);
  const topic = findTopic(ui.trackId, ui.topicId);
  if (!track || !topic) return renderHome();

  const isDone = appState.completedTopics.includes(topic.id);
  const globalIdx = ALL_TOPICS.findIndex(tp => tp.id === topic.id);
  const prevTopic = globalIdx > 0 ? ALL_TOPICS[globalIdx - 1] : null;
  const nextTopic = globalIdx < ALL_TOPICS.length - 1 ? ALL_TOPICS[globalIdx + 1] : null;
  const chosenQuiz = appState.quizAnswers[topic.id];
  const answered = chosenQuiz !== undefined;

  const tabs = [
    ['importance', '🎯 Importance'],
    ['why', '❓ Why Used'],
    ['where', '🌍 Where Used'],
    ['how', '💻 How + Code'],
    ['conditions', '⚖️ Conditions']
  ];

  return `
    <div class="lesson-header">
      <div>
        <div class="lesson-meta-row">
          <span class="phase-tag" style="color:${track.color};border-color:${track.color}44">${track.icon} ${esc(track.shortTitle)}</span>
          <span class="mini-tag level-${topic.level.toLowerCase()}">${esc(topic.level)}</span>
          <span class="mini-tag">⏱ ${esc(topic.duration)}</span>
        </div>
        <h1>${esc(topic.title)}</h1>
        <p class="lesson-summary">${esc(topic.summary)}</p>
      </div>
      <button class="btn ${isDone ? 'btn-success' : 'btn-primary'}" id="toggleCompleteBtn">
        ${isDone ? '✓ Completed' : 'Mark Complete'}
      </button>
    </div>

    ${renderAnimPlayerHtml(topic.animation)}

    <div class="pillar-tabs" role="tablist">
      ${tabs.map(([id, label]) => `<button class="pillar-tab ${ui.pillarTab === id ? 'active' : ''}" data-pillar="${id}">${label}</button>`).join('')}
    </div>
    <section class="pillar-panel">${renderPillarContent(topic)}</section>

    <div class="callout">
      <div>
        <strong>🏗️ Practice in ShopStream (Stage ${topic.projectLink.stage})</strong>
        <p>${esc(topic.projectLink.text)}</p>
      </div>
      <button class="btn btn-secondary btn-sm" data-open-stage="${topic.projectLink.stage}">Open Stage ${topic.projectLink.stage} →</button>
    </div>

    ${topic.practice ? `
    <section class="practice-card">
      <h3>🛠️ Real-Time Work Practice Lab</h3>
      <p>${esc(topic.practice.task)}</p>
      <button class="btn btn-secondary btn-sm" id="togglePracticeSolBtn">${ui.showPracticeSol ? 'Hide Solution Approach' : 'Reveal Solution Approach'}</button>
      ${ui.showPracticeSol ? `<div class="practice-solution"><strong>✅ Reference Approach:</strong> ${esc(topic.practice.solution)}</div>` : ''}
    </section>` : ''}

    <section class="quiz-card">
      <h3>🧠 Quick Understanding Check</h3>
      <p class="quiz-q">${esc(topic.quiz.question)}</p>
      <div class="quiz-options">
        ${topic.quiz.options.map((opt, idx) => {
          let cls = 'quiz-opt';
          if (answered) {
            if (idx === topic.quiz.correctIndex) cls += ' correct';
            else if (idx === chosenQuiz) cls += ' wrong';
          }
          return `<button class="${cls}" data-quiz-idx="${idx}">${esc(opt)}</button>`;
        }).join('')}
      </div>
      ${answered ? `<div class="quiz-feedback"><strong>${chosenQuiz === topic.quiz.correctIndex ? '✅ Spot on!' : '💡 Not quite — review:'}</strong> ${esc(topic.quiz.explanation)}</div>` : ''}
    </section>

    <div class="lesson-footer-nav">
      ${prevTopic
        ? `<button class="btn btn-ghost" data-open-topic="${prevTopic.trackId}:${prevTopic.id}">← ${esc(prevTopic.title)}</button>`
        : `<span></span>`}
      ${nextTopic
        ? `<button class="btn btn-primary" data-open-topic="${nextTopic.trackId}:${nextTopic.id}">Next: ${esc(nextTopic.title)} →</button>`
        : `<button class="btn btn-success" data-nav="projects">Go Build ShopStream Capstone →</button>`}
    </div>
  `;
}

function renderProjectsView() {
  const stage = PROJECT_STAGES.find(s => s.stage === ui.projectStage) || PROJECT_STAGES[0];
  const stageDone = stage.tasks.filter(t => appState.projectTasks.includes(t.id)).length;
  const pct = Math.round((stageDone / stage.tasks.length) * 100);

  return `
    <div class="section-head" style="margin-top:0">
      <div>
        <h1>🏗️ ShopStream — Progressive Capstone Builder</h1>
        <p>Start tiny in pure Java and grow the exact same e-commerce platform step by step until it runs on AWS EKS via Jenkins CI/CD & Kafka.</p>
      </div>
    </div>

    <div class="stage-tabs">
      ${PROJECT_STAGES.map(s => {
        const d = s.tasks.filter(t => appState.projectTasks.includes(t.id)).length;
        return `
          <button class="stage-tab ${s.stage === ui.projectStage ? 'active' : ''}" data-open-stage="${s.stage}">
            <div class="stage-tab-num">Stage ${s.stage} · ${d}/${s.tasks.length}</div>
            <div class="stage-tab-title">${esc(s.badge)}</div>
          </button>`;
      }).join('')}
    </div>

    <section class="project-panel">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <span class="phase-tag">${esc(stage.size)}</span>
          <h2 style="margin:8px 0 6px;font-size:24px">Stage ${stage.stage}: ${esc(stage.title)}</h2>
          <p style="margin:0;color:var(--text-secondary);max-width:740px"><strong>Why add these technologies now?</strong> ${esc(stage.whyAddNow)}</p>
        </div>
        <div style="min-width:160px">
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:5px;text-align:right">Stage Completion: <strong>${pct}%</strong></div>
          <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px">
        ${stage.techs.map(t => `<span class="mini-tag" style="color:var(--cyan);border-color:rgba(34,211,238,0.35)">${esc(t)}</span>`).join('')}
      </div>

      ${renderAnimPlayerHtml(stage.animation)}

      <h3 style="margin:20px 0 8px">✅ Step-by-Step Build Checklist</h3>
      <div class="checklist">
        ${stage.tasks.map(t => {
          const checked = appState.projectTasks.includes(t.id);
          return `
            <label class="check-item ${checked ? 'checked' : ''}">
              <input type="checkbox" data-project-task="${t.id}" ${checked ? 'checked' : ''} />
              <span style="${checked ? 'text-decoration:line-through;color:var(--text-muted)' : ''}">${esc(t.text)}</span>
            </label>`;
        }).join('')}
      </div>

      <div class="two-col" style="margin-top:20px">
        <div class="code-box">
          <div class="code-box-head"><span>Project Folder Structure</span></div>
          <pre><code>${esc(stage.folderTree)}</code></pre>
        </div>
        <div class="code-box">
          <div class="code-box-head">
            <span>Starter: ${esc(stage.starterFile)}</span>
            <button class="copy-btn" data-copy-id="stageCode">Copy</button>
          </div>
          <pre id="stageCode"><code>${esc(stage.starterCode)}</code></pre>
        </div>
      </div>

      <div class="callout" style="margin-top:18px;margin-bottom:0">
        <div>
          <strong>🏁 Stage ${stage.stage} Milestone</strong>
          <p>${esc(stage.milestone)}</p>
        </div>
        ${stage.stage < PROJECT_STAGES.length
          ? `<button class="btn btn-primary btn-sm" data-open-stage="${stage.stage + 1}">Next: Stage ${stage.stage + 1} →</button>`
          : `<span class="btn btn-success btn-sm">🎉 Capstone Complete!</span>`}
      </div>
    </section>
  `;
}

function renderRoadmapView() {
  const phaseInfo = [
    { num: 1, title: 'Phase 1 · Core Java & DSA Foundations', goal: 'Think in objects, memory, Big-O complexity, and clean data structures.', stage: 1 },
    { num: 2, title: 'Phase 2 · Databases, Spring Boot & REST APIs', goal: 'Build durable, tested HTTP backends with ACID safety and fast SQL.', stage: 2 },
    { num: 3, title: 'Phase 3 · Microservices & Apache Kafka', goal: 'Scale teams and traffic using fault-isolated services and event-driven Sagas.', stage: 4 },
    { num: 4, title: 'Phase 4 · Docker, Kubernetes, CI/CD & AWS', goal: 'Ship zero-downtime cloud-native systems automatically from git push to users.', stage: 6 }
  ];

  return `
    <div class="section-head" style="margin-top:0">
      <div>
        <h1>🗺️ Full-Stack Java Learning Roadmap</h1>
        <p>Follow this exact sequence to avoid overwhelm — every phase unlocks the next ShopStream project stage.</p>
      </div>
    </div>

    <div class="callout">
      <div>
        <strong>🛠️ Local Coding Setup Tip (macOS)</strong>
        <p>Your browser runs this animated platform with zero setup! When you start coding the ShopStream Java projects locally, install Java 21 & Maven with:<br/>
        <code>brew install --cask temurin@21 && brew install maven</code></p>
      </div>
      <button class="copy-btn" data-copy-text="brew install --cask temurin@21 && brew install maven">Copy Command</button>
    </div>

    <div class="roadmap-list">
      ${phaseInfo.map(ph => {
        const tracks = ALL_TRACKS.filter(t => t.phaseNum === ph.num);
        return `
          <div class="roadmap-phase">
            <div class="roadmap-phase-head">
              <div>
                <h2 style="margin:0;font-size:18px">${esc(ph.title)}</h2>
                <p style="margin:4px 0 0;font-size:13px;color:var(--text-secondary)">${esc(ph.goal)}</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-open-stage="${ph.stage}">Unlock ShopStream Stage ${ph.stage} →</button>
            </div>
            <div class="roadmap-chips">
              ${tracks.map(t => {
                const d = countTrackDone(t);
                return `<button class="roadmap-chip" data-track="${t.id}"><span>${t.icon}</span><strong>${esc(t.title)}</strong><span class="mini-tag">${d}/${t.topics.length}</span></button>`;
              }).join('')}
            </div>
          </div>`;
      }).join('')}
    </div>
  `;
}

function bindDynamicControls() {
  const anim = getActiveAnimation();
  if (anim) {
    const prevBtn = document.getElementById('animPrevBtn');
    const nextBtn = document.getElementById('animNextBtn');
    const playBtn = document.getElementById('animPlayBtn');
    const resetBtn = document.getElementById('animResetBtn');
    const speedSel = document.getElementById('animSpeedSel');

    if (prevBtn) prevBtn.onclick = () => {
      ui.animPlaying = false;
      stopAnim();
      ui.animStep = (ui.animStep - 1 + anim.steps.length) % anim.steps.length;
      if (playBtn) playBtn.textContent = '▶ Play';
      updateAnimStageDom();
    };
    if (nextBtn) nextBtn.onclick = () => {
      ui.animPlaying = false;
      stopAnim();
      ui.animStep = (ui.animStep + 1) % anim.steps.length;
      if (playBtn) playBtn.textContent = '▶ Play';
      updateAnimStageDom();
    };
    if (resetBtn) resetBtn.onclick = () => {
      ui.animStep = 0;
      updateAnimStageDom();
    };
    if (playBtn) playBtn.onclick = () => {
      ui.animPlaying = !ui.animPlaying;
      playBtn.textContent = ui.animPlaying ? '⏸ Pause' : '▶ Play';
      if (ui.animPlaying) startAnimLoop();
      else stopAnim();
    };
    if (speedSel) speedSel.onchange = (e) => {
      ui.animSpeed = Number(e.target.value) || 1;
      if (ui.animPlaying) startAnimLoop();
    };
    startAnimLoop();
  }

  const toggleBtn = document.getElementById('toggleCompleteBtn');
  if (toggleBtn && ui.topicId) {
    toggleBtn.onclick = () => {
      const idx = appState.completedTopics.indexOf(ui.topicId);
      if (idx >= 0) {
        appState.completedTopics.splice(idx, 1);
        showToast('Marked as incomplete');
      } else {
        appState.completedTopics.push(ui.topicId);
        showToast('Topic mastered! Progress saved.');
      }
      saveState();
      render();
    };
  }

  const solBtn = document.getElementById('togglePracticeSolBtn');
  if (solBtn) {
    solBtn.onclick = () => {
      ui.showPracticeSol = !ui.showPracticeSol;
      render();
    };
  }
}

function render() {
  renderSidebar();
  renderBreadcrumbs();
  if (ui.view === 'home') contentEl.innerHTML = renderHome();
  else if (ui.view === 'track') contentEl.innerHTML = renderTrackView();
  else if (ui.view === 'topic') contentEl.innerHTML = renderTopicView();
  else if (ui.view === 'projects') contentEl.innerHTML = renderProjectsView();
  else if (ui.view === 'roadmap') contentEl.innerHTML = renderRoadmapView();
  bindDynamicControls();
}

// Global click delegation
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    navigate({ view: navBtn.dataset.nav });
    return;
  }
  const trackBtn = e.target.closest('[data-track]');
  if (trackBtn) {
    navigate({ view: 'track', trackId: trackBtn.dataset.track, topicId: null });
    return;
  }
  const topicBtn = e.target.closest('[data-open-topic]');
  if (topicBtn) {
    const [trackId, topicId] = topicBtn.dataset.openTopic.split(':');
    searchModalEl.hidden = true;
    navigate({ view: 'topic', trackId, topicId, pillarTab: 'importance' });
    return;
  }
  const stageBtn = e.target.closest('[data-open-stage]');
  if (stageBtn) {
    navigate({ view: 'projects', projectStage: Number(stageBtn.dataset.openStage) });
    return;
  }
  const phaseBtn = e.target.closest('[data-phase]');
  if (phaseBtn) {
    ui.phaseFilter = phaseBtn.dataset.phase;
    render();
    return;
  }
  const pillarBtn = e.target.closest('[data-pillar]');
  if (pillarBtn) {
    ui.pillarTab = pillarBtn.dataset.pillar;
    render();
    return;
  }
  const dotBtn = e.target.closest('[data-anim-dot]');
  if (dotBtn) {
    ui.animPlaying = false;
    stopAnim();
    ui.animStep = Number(dotBtn.dataset.animDot);
    const playBtn = document.getElementById('animPlayBtn');
    if (playBtn) playBtn.textContent = '▶ Play';
    updateAnimStageDom();
    return;
  }
  const quizBtn = e.target.closest('[data-quiz-idx]');
  if (quizBtn && ui.topicId) {
    const idx = Number(quizBtn.dataset.quizIdx);
    appState.quizAnswers[ui.topicId] = idx;
    const tp = findTopic(ui.trackId, ui.topicId);
    if (tp && idx === tp.quiz.correctIndex && !appState.completedTopics.includes(ui.topicId)) {
      appState.completedTopics.push(ui.topicId);
      showToast('Correct! Topic marked complete.');
    }
    saveState();
    render();
    return;
  }
  const copyIdBtn = e.target.closest('[data-copy-id]');
  if (copyIdBtn) {
    const el = document.getElementById(copyIdBtn.dataset.copyId);
    if (el) {
      navigator.clipboard?.writeText(el.innerText).then(() => showToast('Code copied!')).catch(() => showToast('Select code to copy'));
    }
    return;
  }
  const copyTxtBtn = e.target.closest('[data-copy-text]');
  if (copyTxtBtn) {
    navigator.clipboard?.writeText(copyTxtBtn.dataset.copyText).then(() => showToast('Command copied!')).catch(() => showToast('Select command to copy'));
  }
});

// Project checklist handler
document.addEventListener('change', (e) => {
  const cb = e.target.closest('[data-project-task]');
  if (!cb) return;
  const id = cb.dataset.projectTask;
  const idx = appState.projectTasks.indexOf(id);
  if (cb.checked && idx === -1) appState.projectTasks.push(id);
  if (!cb.checked && idx >= 0) appState.projectTasks.splice(idx, 1);
  saveState();
  render();
});

// Topbar & Mobile Menu
document.getElementById('navRoadmapBtn').onclick = () => navigate({ view: 'roadmap' });
document.getElementById('navProjectsBtn').onclick = () => navigate({ view: 'projects' });
document.getElementById('mobileMenuBtn').onclick = () => {
  sidebarEl.classList.toggle('open');
  backdropEl.classList.toggle('open');
};
backdropEl.onclick = () => {
  sidebarEl.classList.remove('open');
  backdropEl.classList.remove('open');
};

// Search
function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    searchModalEl.hidden = true;
    return;
  }
  const hits = ALL_TOPICS.filter(tp =>
    tp.title.toLowerCase().includes(q) ||
    tp.summary.toLowerCase().includes(q) ||
    tp.trackTitle.toLowerCase().includes(q) ||
    tp.pillars.why.toLowerCase().includes(q)
  );
  document.getElementById('searchModalTitle').textContent = `Search Results (${hits.length}) for "${query}"`;
  searchResultsEl.innerHTML = hits.length
    ? hits.map(h => `
        <button class="search-hit" data-open-topic="${h.trackId}:${h.id}">
          <strong>${esc(h.title)}</strong>
          <small>${esc(h.trackTitle)} · ${esc(h.level)} · ${esc(h.summary.slice(0, 95))}...</small>
        </button>`).join('')
    : `<div style="padding:18px;color:var(--text-muted);text-align:center">No matching topics found. Try "Kafka", "JWT", "B-Tree", or "Docker".</div>`;
  searchModalEl.hidden = false;
}

searchInputEl.addEventListener('input', (e) => runSearch(e.target.value));
document.getElementById('closeSearchModal').onclick = () => { searchModalEl.hidden = true; };
searchModalEl.addEventListener('click', (e) => { if (e.target === searchModalEl) searchModalEl.hidden = true; });
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInputEl.focus();
  }
  if (e.key === 'Escape') searchModalEl.hidden = true;
});

// Boot!
render();
