import { CORE_TRACKS } from './data/tracks-core.js';
import { BACKEND_TRACKS } from './data/tracks-backend.js';
import { DEVOPS_TRACKS } from './data/tracks-devops.js';
import { DB_FAMILY_TRACKS } from './data/tracks-db-family.js';
import { PHASE1_EXTRA_TOPICS } from './data/tracks-phase1-extra.js';
import { PHASE2_EXTRA_TOPICS } from './data/tracks-phase2-extra.js';
import { PHASE34_EXTRA_TOPICS } from './data/tracks-phase34-extra.js';
import { GAP1_TOPICS } from './data/tracks-tiers-gap1.js';
import { GAP2_TOPICS } from './data/tracks-tiers-gap2.js';
import { DETAIL_P12_TOPICS } from './data/tracks-detail-p12.js';
import { DETAIL_P34_TOPICS } from './data/tracks-detail-p34.js';
import { W3_GFG_CORE_TOPICS } from './data/tracks-w3-gfg-core.js';
import { W3_GFG_CLOUD_TOPICS } from './data/tracks-w3-gfg-cloud.js';
import { DEEP_EXTRA_TOPICS } from './data/tracks-deep-extra.js';
import { JAVA_COMPLETE_BASICS } from './data/tracks-java-basics.js';
import { JAVA_COMPLETE_INT_ADV } from './data/tracks-java-int-adv.js';
import { enrichTopic } from './data/enrich-all.js';
import { PROJECT_STAGES } from './data/projects.js';
import { renderAnimationFrame } from './animations.js';
import { icon, TRACK_ICON_MAP } from './icons.js';
import {
  isSpeechSupported,
  isAudioEnabled,
  setAudioEnabled,
  getEnglishVoices,
  formatVoiceLabel,
  getSelectedVoiceName,
  setSelectedVoiceName,
  speakText,
  stopSpeaking,
  onVoicesChanged,
  onSpeakingStateChange
} from './voice.js';

const TIER_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const TIER_META = [
  { key: 'Beginner', label: 'Basic', desc: 'Fundamentals from scratch' },
  { key: 'Intermediate', label: 'Intermediate', desc: 'Real-world production patterns' },
  { key: 'Advanced', label: 'Advanced', desc: 'Internals, reliability, and scale' }
];
const displayTier = (lvl) => (lvl === 'Beginner' ? 'Basic' : lvl);

function mergeTopics(base, ...sources) {
  const combined = [...base];
  sources.forEach(list => { if (list) combined.push(...list); });
  return combined.sort((a, b) => (TIER_ORDER[a.level] ?? 9) - (TIER_ORDER[b.level] ?? 9));
}

const ALL_TRACKS = [...CORE_TRACKS, ...DB_FAMILY_TRACKS, ...BACKEND_TRACKS, ...DEVOPS_TRACKS].map(track => ({
  ...track,
  topics: mergeTopics(
    track.topics,
    PHASE1_EXTRA_TOPICS[track.id],
    PHASE2_EXTRA_TOPICS[track.id],
    PHASE34_EXTRA_TOPICS[track.id],
    GAP1_TOPICS[track.id],
    GAP2_TOPICS[track.id],
    DETAIL_P12_TOPICS[track.id],
    DETAIL_P34_TOPICS[track.id],
    W3_GFG_CORE_TOPICS[track.id],
    W3_GFG_CLOUD_TOPICS[track.id],
    DEEP_EXTRA_TOPICS[track.id],
    track.id === 'java' ? JAVA_COMPLETE_BASICS : null,
    track.id === 'java' ? JAVA_COMPLETE_INT_ADV : null
  ).map(tp => enrichTopic(tp, track))
}));

const ALL_TOPICS = ALL_TRACKS.flatMap(t =>
  t.topics.map((topic, idx) => ({
    ...topic,
    trackId: t.id,
    trackTitle: t.title,
    trackShort: t.shortTitle,
    order: idx + 1
  }))
);

const PHASE_LABELS = {
  1: 'Foundation',
  2: 'Data and backend',
  3: 'Distributed systems',
  4: 'Cloud and delivery'
};

const HERO_PREVIEW_ANIM = {
  mode: 'pipeline',
  title: 'ShopStream request path',
  steps: [
    {
      nodes: [
        { id: 'j', label: 'Java 21', sub: 'JVM + Virtual Threads' },
        { id: 's', label: 'Spring Boot', sub: 'REST + Security' },
        { id: 'k', label: 'Kafka', sub: 'Event log' },
        { id: 'c', label: 'EKS on AWS', sub: 'Docker + CI/CD' }
      ],
      activeIndex: 0,
      packet: { from: 0, to: 1, label: 'Order DTO' },
      caption: 'Core Java domain logic compiles to bytecode on JVM 21.',
      audio: 'Welcome to ShopStream. Step 1: Core Java domain logic compiles to portable bytecode and runs efficiently on JVM 21 with Virtual Threads.'
    },
    {
      activeIndex: 1,
      packet: { from: 1, to: 2, label: 'OrderCreated' },
      caption: 'Spring Boot persists the order atomically and emits an event.',
      audio: 'Step 2: Spring Boot handles the REST request, persists the order atomically in the database, and publishes an OrderCreated event.'
    },
    {
      activeIndex: 2,
      packet: { from: 2, to: 3, label: 'Consumer lag 0' },
      caption: 'Kafka fans out events to inventory, email, and analytics.',
      audio: 'Step 3: Apache Kafka reliably fans out that event in parallel to inventory, email, and analytics microservices.'
    },
    {
      activeIndex: 3,
      packet: { from: 3, to: 3, label: 'Rollout ready' },
      caption: 'Jenkins builds and deploys containers onto EKS across AZs.',
      audio: 'Step 4: Jenkins builds Docker containers and deploys them safely onto Kubernetes EKS clusters running across AWS Availability Zones.'
    }
  ]
};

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

const ui = {
  view: 'home',
  trackId: null,
  topicId: null,
  pillarTab: 'importance',
  phaseFilter: 'all',
  levelFilter: 'all',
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

function fmt(str) {
  return esc(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary);font-weight:500">$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="mono" style="color:var(--text-primary);background:var(--bg-raised);padding:1px 5px;border-radius:4px;font-size:0.9em">$1</code>');
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function stopAnim() {
  if (ui.animTimer) {
    clearTimeout(ui.animTimer);
    clearInterval(ui.animTimer);
    ui.animTimer = null;
  }
  stopSpeaking();
}

function getActiveAnimation() {
  if (ui.view === 'home') return HERO_PREVIEW_ANIM;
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

function speakCurrentStep({ autoAdvance = false } = {}) {
  const anim = getActiveAnimation();
  if (!anim || !isAudioEnabled()) return false;
  const st = anim.steps[ui.animStep];
  const script = st?.audio || st?.caption || '';
  return speakText(script, {
    rate: ui.animSpeed,
    onEnd: () => {
      if (!autoAdvance || !ui.animPlaying || !isAudioEnabled()) return;
      if (anim.steps.length <= 1) return;
      ui.animTimer = setTimeout(() => {
        if (!ui.animPlaying) return;
        ui.animStep = (ui.animStep + 1) % anim.steps.length;
        updateAnimStageDom();
        speakCurrentStep({ autoAdvance: true });
      }, 950);
    }
  });
}

function startAnimLoop({ speakNow = false } = {}) {
  stopAnim();
  const anim = getActiveAnimation();
  if (!anim || !anim.steps) return;
  if (ui.view !== 'home' && isAudioEnabled() && speakNow && ui.animPlaying) {
    speakCurrentStep({ autoAdvance: true });
    return;
  }
  if (anim.steps.length <= 1 || !ui.animPlaying) return;
  const delay = Math.round(5500 / ui.animSpeed);
  ui.animTimer = setInterval(() => {
    ui.animStep = (ui.animStep + 1) % anim.steps.length;
    updateAnimStageDom();
  }, delay);
}

function updateAnimStageDom() {
  const anim = getActiveAnimation();
  if (!anim) return;
  const step = anim.steps[ui.animStep] || anim.steps[0];
  const wrap = document.getElementById('animCanvasWrap');
  const capText = document.getElementById('animCaptionText');
  const stepBadge = document.getElementById('animStepBadge');
  const sceneTag = document.getElementById('animSceneTag');
  const dotsWrap = document.getElementById('animDots');
  const sceneStrip = document.getElementById('animSceneStrip');
  if (wrap) wrap.innerHTML = renderAnimationFrame(anim, ui.animStep);
  if (capText) capText.textContent = step?.caption || '';
  if (stepBadge) stepBadge.textContent = `${ui.animStep + 1} / ${anim.steps.length}`;
  if (sceneTag) sceneTag.textContent = step?.scene || 'Diagram';
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.anim-dot-btn').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === ui.animStep);
    });
  }
  if (sceneStrip) {
    sceneStrip.querySelectorAll('.anim-scene-pill').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === ui.animStep);
    });
  }
}

function findTrack(trackId) { return ALL_TRACKS.find(t => t.id === trackId); }
function findTopic(trackId, topicId) {
  const track = findTrack(trackId);
  return track ? track.topics.find(tp => tp.id === topicId) : null;
}
function countTrackDone(track) {
  return track.topics.filter(tp => appState.completedTopics.includes(tp.id)).length;
}
function trackIcon(trackId, size = 16) {
  return icon(TRACK_ICON_MAP[trackId] || 'grid', size);
}

function navigate(next) {
  stopAnim();
  Object.assign(ui, next);
  if (next.view === 'home' || next.view === 'topic' || next.view === 'projects') {
    ui.animStep = 0;
    ui.animPlaying = true;
    ui.showPracticeSol = false;
  }
  if (next.view === 'track' && next.trackId !== ui.trackId) {
    ui.levelFilter = 'all';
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
  document.getElementById('sidebarProgressText').textContent = `${doneCount} of ${totalCount} topics completed`;

  let html = `
    <div class="nav-section-label">Workspace</div>
    <button class="nav-item ${ui.view === 'home' ? 'active' : ''}" data-nav="home">
      ${icon('home', 16)}<span class="nav-item-title">Overview</span>
    </button>
    <button class="nav-item ${ui.view === 'roadmap' ? 'active' : ''}" data-nav="roadmap">
      ${icon('map', 16)}<span class="nav-item-title">Roadmap</span>
    </button>
    <button class="nav-item ${ui.view === 'projects' ? 'active' : ''}" data-nav="projects">
      ${icon('layers', 16)}<span class="nav-item-title">ShopStream Lab</span>
      <span class="nav-count">6</span>
    </button>`;

  [1, 2, 3, 4].forEach(phaseNum => {
    html += `<div class="nav-section-label">Phase ${phaseNum} · ${PHASE_LABELS[phaseNum]}</div>`;
    ALL_TRACKS.filter(t => t.phaseNum === phaseNum).forEach(track => {
      const done = countTrackDone(track);
      const isTrackActive = (ui.view === 'track' || ui.view === 'topic') && ui.trackId === track.id;
      const isExpanded = ui.expandedTrack === track.id || isTrackActive;
      html += `
        <button class="nav-item ${isTrackActive && ui.view === 'track' ? 'active' : ''}" data-track="${track.id}">
          ${trackIcon(track.id, 16)}
          <span class="nav-item-title">${esc(track.shortTitle)}</span>
          <span class="nav-count">${done}/${track.topics.length}</span>
        </button>`;
      if (isExpanded) {
        html += `<div class="nav-topic-list">`;
        let prevTier = null;
        track.topics.forEach(tp => {
          if (tp.level !== prevTier) {
            html += `<div class="nav-tier-label">${displayTier(tp.level)}</div>`;
            prevTier = tp.level;
          }
          const isDone = appState.completedTopics.includes(tp.id);
          const isCur = ui.view === 'topic' && ui.topicId === tp.id;
          html += `
            <button class="nav-topic-btn ${isCur ? 'active' : ''} ${isDone ? 'done' : ''}" data-open-topic="${track.id}:${tp.id}">
              <span class="check-dot">${isDone ? icon('check', 10) : ''}</span>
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
    breadcrumbsEl.innerHTML = `<span class="crumb-current">Overview</span>`;
    return;
  }
  if (ui.view === 'roadmap') {
    breadcrumbsEl.innerHTML = `<button data-nav="home">Overview</button><span>/</span><span class="crumb-current">Roadmap</span>`;
    return;
  }
  if (ui.view === 'projects') {
    const st = PROJECT_STAGES.find(s => s.stage === ui.projectStage);
    breadcrumbsEl.innerHTML = `<button data-nav="home">Overview</button><span>/</span><button data-nav="projects">ShopStream Lab</button><span>/</span><span class="crumb-current">Stage ${st.stage}</span>`;
    return;
  }
  const track = findTrack(ui.trackId);
  if (ui.view === 'track' && track) {
    breadcrumbsEl.innerHTML = `<button data-nav="home">Overview</button><span>/</span><span class="crumb-current">${esc(track.title)}</span>`;
    return;
  }
  const topic = findTopic(ui.trackId, ui.topicId);
  if (ui.view === 'topic' && track && topic) {
    breadcrumbsEl.innerHTML = `
      <button data-nav="home">Overview</button><span>/</span>
      <button data-track="${track.id}">${esc(track.shortTitle)}</button><span>/</span>
      <span class="crumb-current">${esc(topic.title)}</span>`;
  }
}

function renderAnimPlayerHtml(anim) {
  if (!anim) return '';
  const step = anim.steps[ui.animStep] || anim.steps[0];
  const dots = anim.steps.map((s, i) =>
    `<button class="anim-dot-btn ${i === ui.animStep ? 'active' : ''}" data-anim-dot="${i}" title="${esc(s.scene || `Step ${i + 1}`)}" aria-label="Go to step ${i + 1}"></button>`
  ).join('');
  const scenePills = anim.steps.some(s => s.scene)
    ? `<div class="anim-scene-strip" id="animSceneStrip" role="tablist" aria-label="Animation scenes">
        ${anim.steps.map((s, i) => `<button class="anim-scene-pill ${i === ui.animStep ? 'active' : ''}" data-anim-dot="${i}" role="tab"><span class="scene-num">${i + 1}</span><span>${esc(s.scene || `Step ${i + 1}`)}</span></button>`).join('')}
      </div>`
    : '';
  return `
    <section class="anim-stage-card" aria-label="Interactive diagram">
      <div class="anim-stage-header">
        <span class="anim-stage-title">${esc(anim.title)}</span>
        <span class="quiet-tag accent" id="animSceneTag">${esc(step.scene || 'Diagram')}</span>
      </div>
      ${scenePills}
      <div class="anim-canvas-wrap" id="animCanvasWrap">
        ${renderAnimationFrame(anim, ui.animStep)}
      </div>
      <div class="anim-caption-bar">
        <span class="anim-step-badge" id="animStepBadge">${ui.animStep + 1} / ${anim.steps.length}</span>
        <div class="anim-caption-text" id="animCaptionText">${esc(step.caption)}</div>
      </div>
      <div class="anim-controls">
        <div class="anim-ctrl-group">
          <button class="btn btn-secondary btn-sm" id="animPrevBtn" aria-label="Previous step">${icon('prev', 14)}Prev</button>
          <button class="btn btn-primary btn-sm" id="animPlayBtn">${icon(ui.animPlaying ? 'pause' : 'play', 14)}${ui.animPlaying ? 'Pause' : 'Play'}</button>
          <button class="btn btn-secondary btn-sm" id="animNextBtn" aria-label="Next step">Next${icon('next', 14)}</button>
          <button class="btn btn-ghost btn-sm" id="animResetBtn" aria-label="Reset diagram">${icon('reset', 14)}</button>
        </div>
        <div class="anim-dots" id="animDots">${dots}</div>
        <div class="anim-ctrl-group">
          ${isSpeechSupported() ? `
            <button class="btn btn-sm ${isAudioEnabled() ? 'btn-audio-on' : 'btn-ghost'}" id="animAudioBtn" title="Toggle voice narration">
              ${icon(isAudioEnabled() ? 'volumeOn' : 'volumeOff', 14)}${isAudioEnabled() ? 'Audio on' : 'Audio off'}
            </button>
            <select id="animVoiceSel" class="speed-select voice-select" aria-label="Narrator voice">
              ${(() => {
                const voices = getEnglishVoices();
                const sel = voices.some(v => v.name === getSelectedVoiceName()) ? getSelectedVoiceName() : (voices[0]?.name || '');
                if (!voices.length) return '<option value="">US / UK voice</option>';
                return voices.map(v => `<option value="${esc(v.name)}" ${v.name === sel ? 'selected' : ''}>${esc(formatVoiceLabel(v))}</option>`).join('');
              })()}
            </select>
          ` : ''}
          <label for="animSpeedSel" style="font-size:12px;color:var(--text-muted)">Speed</label>
          <select id="animSpeedSel" class="speed-select">
            <option value="0.5" ${ui.animSpeed === 0.5 ? 'selected' : ''}>0.5×</option>
            <option value="1" ${ui.animSpeed === 1 ? 'selected' : ''}>1×</option>
            <option value="1.5" ${ui.animSpeed === 1.5 ? 'selected' : ''}>1.5×</option>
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
    const bCnt = t.topics.filter(tp => tp.level === 'Beginner').length;
    const iCnt = t.topics.filter(tp => tp.level === 'Intermediate').length;
    const aCnt = t.topics.filter(tp => tp.level === 'Advanced').length;
    return `
      <article class="track-card" data-track="${t.id}">
        <div class="track-card-top">
          <div class="track-icon-box">${trackIcon(t.id, 18)}</div>
          <span class="phase-label">Phase ${t.phaseNum} · ${PHASE_LABELS[t.phaseNum]}</span>
        </div>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.description)}</p>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <div class="track-card-meta">
          <span class="tier-summary-mono">B ${bCnt} · I ${iCnt} · A ${aCnt}</span>
          <strong>${done}/${t.topics.length}</strong>
        </div>
      </article>`;
  }).join('');

  return `
    <section class="hero-split">
      <div class="hero-copy">
        <div class="hero-kicker">Java systems curriculum</div>
        <h1>From Core Java to production AWS, one diagram at a time</h1>
        <p>Learn Java, DSA, SQL, Spring Boot, REST APIs, microservices, Kafka, Docker, Kubernetes, CI/CD, and AWS with step-by-step interactive diagrams, runnable code examples, trade-offs, and a six-stage project.</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" data-open-topic="java:java-jvm">Start with Core Java</button>
          <button class="btn btn-secondary btn-lg" data-nav="projects">Open ShopStream Lab</button>
        </div>
      </div>

      <div class="hero-preview">
        <div class="hero-preview-bar">
          <span class="hero-preview-title">shopstream / request-flow</span>
          <span class="anim-step-badge" id="animStepBadge">${ui.animStep + 1} / ${HERO_PREVIEW_ANIM.steps.length}</span>
        </div>
        <div class="hero-preview-body" id="animCanvasWrap">
          ${renderAnimationFrame(HERO_PREVIEW_ANIM, ui.animStep)}
        </div>
        <div class="hero-preview-foot">
          <span id="animCaptionText">${esc(HERO_PREVIEW_ANIM.steps[ui.animStep].caption)}</span>
          <button data-nav="projects">Inspect ${icon('arrowRight', 13)}</button>
        </div>
      </div>
    </section>

    <div class="metrics-row">
      <div class="metric-card"><div class="metric-val">${ALL_TRACKS.length}</div><div class="metric-label">Technology tracks</div></div>
      <div class="metric-card"><div class="metric-val">${ALL_TOPICS.length}</div><div class="metric-label">Interactive lessons</div></div>
      <div class="metric-card"><div class="metric-val">6</div><div class="metric-label">Project stages</div></div>
      <div class="metric-card"><div class="metric-val">${doneTasks}/${totalTasks}</div><div class="metric-label">Build tasks checked</div></div>
    </div>

    <div class="phase-progress-grid">
      ${[1, 2, 3, 4].map(num => {
        const phTracks = ALL_TRACKS.filter(t => t.phaseNum === num);
        const total = phTracks.reduce((a, t) => a + t.topics.length, 0);
        const done = phTracks.reduce((a, t) => a + countTrackDone(t), 0);
        const pct = total ? Math.round((done / total) * 100) : 0;
        return `
          <button class="phase-prog-card ${ui.phaseFilter === String(num) ? 'active' : ''}" data-phase="${num}">
            <div class="phase-prog-top"><span>Phase ${num} · ${done}/${total}</span><strong>${pct}%</strong></div>
            <div class="phase-prog-title">${PHASE_LABELS[num]}</div>
            <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          </button>`;
      }).join('')}
    </div>

    <div class="method-row">
      <div class="method-item"><strong>1. Importance</strong><span>Why it matters on the job</span></div>
      <div class="method-item"><strong>2. Why used</strong><span>The problem it solves</span></div>
      <div class="method-item"><strong>3. Where used</strong><span>Real production systems</span></div>
      <div class="method-item"><strong>4. How to use</strong><span>Copyable code example</span></div>
      <div class="method-item"><strong>5. Conditions</strong><span>When to choose or avoid</span></div>
    </div>

    <div class="section-head">
      <div>
        <h2>Technology tracks</h2>
        <p>Study each technology independently, or work through Phases 1 to 4 in order.</p>
      </div>
    </div>

    <div class="filter-row">
      ${[
        ['all', 'All tracks'],
        ['1', 'Phase 1 · Foundation'],
        ['2', 'Phase 2 · Data & backend'],
        ['3', 'Phase 3 · Distributed'],
        ['4', 'Phase 4 · Cloud & delivery']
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

  const filterHtml = [
    { key: 'all', label: `All (${track.topics.length})` },
    ...TIER_META.map(m => {
      const items = track.topics.filter(tp => tp.level === m.key);
      const d = items.filter(tp => appState.completedTopics.includes(tp.id)).length;
      return { key: m.key, label: `${m.label} (${d}/${items.length})` };
    })
  ].map(f => `<button class="pill-btn ${ui.levelFilter === f.key ? 'active' : ''}" data-level="${f.key}">${f.label}</button>`).join('');

  const groupsToShow = ui.levelFilter === 'all'
    ? TIER_META
    : TIER_META.filter(m => m.key === ui.levelFilter);

  const groupedHtml = groupsToShow.map(meta => {
    const items = track.topics.filter(tp => tp.level === meta.key);
    if (!items.length) return '';
    const gDone = items.filter(tp => appState.completedTopics.includes(tp.id)).length;
    const rows = items.map((tp, idx) => {
      const isDone = appState.completedTopics.includes(tp.id);
      return `
        <div class="topic-row ${isDone ? 'done' : ''}" data-open-topic="${track.id}:${tp.id}">
          <div class="topic-num">${isDone ? icon('check', 13) : String(idx + 1).padStart(2, '0')}</div>
          <div class="topic-row-body">
            <h3>${esc(tp.title)}</h3>
            <p>${esc(tp.summary)}</p>
          </div>
          <div class="topic-row-meta">
            <span class="quiet-tag">${tp.animation.steps.length} ${tp.animation.steps.length === 1 ? 'step' : 'steps'}</span>
            <span class="quiet-tag ${isDone ? 'pos' : ''}">${displayTier(tp.level)}</span>
            <span>${esc(tp.duration)}</span>
          </div>
        </div>`;
    }).join('');
    return `
      <section class="tier-group">
        <div class="tier-group-head">
          <h3>${meta.label} <span class="mono" style="font-size:11.5px">${gDone}/${items.length}</span></h3>
          <span>${meta.desc}</span>
        </div>
        <div class="topic-table">${rows}</div>
      </section>`;
  }).join('');

  return `
    <section class="track-header">
      <div class="track-header-top">
        <div>
          <span class="phase-label">Phase ${track.phaseNum} · ${PHASE_LABELS[track.phaseNum]}</span>
          <h1>${trackIcon(track.id, 24)} ${esc(track.title)}</h1>
          <p>${esc(track.description)}</p>
        </div>
        <button class="btn btn-primary" data-open-topic="${track.id}:${track.topics[0].id}">Start from Basic</button>
      </div>
      <div style="margin-top:20px;max-width:420px">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:8px" class="num">
          <span>Track progress</span><strong style="color:var(--text-primary);font-weight:500">${done}/${track.topics.length} (${pct}%)</strong>
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      </div>
    </section>

    <div class="section-head" style="margin-top:24px">
      <div>
        <h2>Lessons by level</h2>
        <p>Progress separately through Basic, Intermediate, and Advanced topics.</p>
      </div>
    </div>

    <div class="filter-row">${filterHtml}</div>
    ${groupedHtml}
  `;
}

function renderPillarContent(topic) {
  const p = topic.pillars;
  if (ui.pillarTab === 'importance') {
    return `
      <h3>Importance</h3>
      <p>${fmt(p.importance)}</p>`;
  }
  if (ui.pillarTab === 'why') {
    return `
      <h3>Why it is used</h3>
      <p>${fmt(p.why)}</p>`;
  }
  if (ui.pillarTab === 'where') {
    return `
      <h3>Where it is used</h3>
      <ul class="bullet-list">${p.where.map(item => `<li>${fmt(item)}</li>`).join('')}</ul>`;
  }
  if (ui.pillarTab === 'how') {
    return `
      <h3>How to use</h3>
      <p>${fmt(p.how.intro)}</p>
      <div class="code-box">
        <div class="code-box-head">
          <span>${esc(p.how.file)} · ${esc(p.how.lang)}</span>
          <button class="copy-btn" data-copy-id="lessonCode">Copy</button>
        </div>
        <pre id="lessonCode"><code>${esc(p.how.code)}</code></pre>
      </div>
      ${p.how.output ? `
      <div class="output-box">
        <div class="output-box-head">Expected output</div>
        <pre><code>${esc(p.how.output)}</code></pre>
      </div>` : ''}`;
  }
  return `
    <h3>Conditions and trade-offs</h3>
    <div class="two-col">
      <div class="condition-card use">
        <h4>Use when</h4>
        <ul class="bullet-list">${p.conditions.useWhen.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      </div>
      <div class="condition-card avoid">
        <h4>Avoid when</h4>
        <ul class="bullet-list">${p.conditions.avoidWhen.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      </div>
    </div>
    <p style="margin-top:16px;font-size:13.5px"><strong style="color:var(--text-primary);font-weight:500">Alternatives:</strong> ${fmt(p.conditions.alternatives)}</p>`;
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
    ['importance', 'target', 'Importance'],
    ['why', 'help', 'Why used'],
    ['where', 'globe', 'Where used'],
    ['how', 'code', 'How and code'],
    ['conditions', 'scale', 'Conditions']
  ];

  return `
    <div class="lesson-header">
      <div>
        <div class="lesson-meta-row">
          <span class="quiet-tag accent">${esc(track.shortTitle)}</span>
          <span class="quiet-tag">${displayTier(topic.level)}</span>
          <span class="quiet-tag">${esc(topic.duration)}</span>
        </div>
        <h1>${esc(topic.title)}</h1>
        <p class="lesson-summary">${esc(topic.summary)}</p>
      </div>
      <button class="btn ${isDone ? 'btn-success' : 'btn-primary'}" id="toggleCompleteBtn">
        ${isDone ? `${icon('check', 15)}Completed` : 'Mark complete'}
      </button>
    </div>

    ${topic.definition ? `
    <section class="def-grid" aria-label="Definition and real-life analogy">
      <div class="def-card primary">
        <div class="def-label">
          <span>Proper definition</span>
          ${isSpeechSupported() ? `<button class="copy-btn" id="speakDefBtn">${icon('volumeOn', 12)} Listen</button>` : ''}
        </div>
        <p>${fmt(topic.definition)}</p>
      </div>
      ${topic.analogy ? `
      <div class="def-card">
        <div class="def-label"><span>Real-life analogy</span></div>
        <p>${fmt(topic.analogy)}</p>
      </div>` : ''}
    </section>` : ''}

    ${renderAnimPlayerHtml(topic.animation)}

    <div class="pillar-tabs" role="tablist">
      ${tabs.map(([id, ic, label]) => `<button class="pillar-tab ${ui.pillarTab === id ? 'active' : ''}" data-pillar="${id}">${icon(ic, 15)}${label}</button>`).join('')}
    </div>
    <section class="pillar-panel">${renderPillarContent(topic)}</section>

    ${topic.deepGuide ? `
    <section class="deep-guide-card">
      <div class="panel-head-row">
        <h3>Step-by-step explanation</h3>
        ${isSpeechSupported() ? `<button class="btn btn-ghost btn-sm" id="speakGuideBtn">${icon('volumeOn', 14)}Listen</button>` : ''}
      </div>
      <ol class="guide-steps">${topic.deepGuide.steps.map(s => `<li>${fmt(s)}</li>`).join('')}</ol>
      ${topic.deepGuide.table ? `
      <h4>Quick reference</h4>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead><tr>${topic.deepGuide.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${topic.deepGuide.table.rows.map(row => `<tr>${row.map(cell => `<td>${fmt(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>` : ''}
      ${topic.deepGuide.mistakes?.length ? `
      <div class="mistakes-box">
        <h4>Common mistakes to avoid</h4>
        <ul>${topic.deepGuide.mistakes.map(m => `<li>${fmt(m)}</li>`).join('')}</ul>
      </div>` : ''}
    </section>` : ''}

    <div class="callout">
      <div>
        <strong>ShopStream connection · Stage ${topic.projectLink.stage}</strong>
        <p>${esc(topic.projectLink.text)}</p>
      </div>
      <button class="btn btn-secondary btn-sm" data-open-stage="${topic.projectLink.stage}">Open stage ${topic.projectLink.stage}${icon('arrowRight', 14)}</button>
    </div>

    ${topic.practice ? `
    <section class="practice-card">
      <h3>${icon('terminal', 15)}Practice exercise</h3>
      <p>${fmt(topic.practice.task)}</p>
      <button class="btn btn-secondary btn-sm" id="togglePracticeSolBtn">${ui.showPracticeSol ? 'Hide solution' : 'Show solution'}</button>
      ${ui.showPracticeSol ? `<div class="practice-solution">${fmt(topic.practice.solution)}</div>` : ''}
    </section>` : ''}

    <section class="quiz-card">
      <h3>Check your understanding</h3>
      <p class="quiz-q">${fmt(topic.quiz.question)}</p>
      <div class="quiz-options">
        ${topic.quiz.options.map((opt, idx) => {
          let cls = 'quiz-opt';
          if (answered) {
            if (idx === topic.quiz.correctIndex) cls += ' correct';
            else if (idx === chosenQuiz) cls += ' wrong';
          }
          return `<button class="${cls}" data-quiz-idx="${idx}">${fmt(opt)}</button>`;
        }).join('')}
      </div>
      ${answered ? `<div class="quiz-feedback"><strong>${chosenQuiz === topic.quiz.correctIndex ? 'Correct. ' : 'Review: '}</strong>${fmt(topic.quiz.explanation)}</div>` : ''}
    </section>

    <div class="lesson-footer-nav">
      ${prevTopic
        ? `<button class="btn btn-ghost" data-open-topic="${prevTopic.trackId}:${prevTopic.id}">${icon('arrowLeft', 14)}${esc(prevTopic.title)}</button>`
        : `<span></span>`}
      ${nextTopic
        ? `<button class="btn btn-primary" data-open-topic="${nextTopic.trackId}:${nextTopic.id}">${esc(nextTopic.title)}${icon('arrowRight', 14)}</button>`
        : `<button class="btn btn-success" data-nav="projects">Open ShopStream Lab${icon('arrowRight', 14)}</button>`}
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
        <h1>ShopStream project lab</h1>
        <p>One e-commerce codebase evolving across six stages from a Java CLI to EKS with Jenkins and Kafka.</p>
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
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:16px">
        <div>
          <span class="quiet-tag">${esc(stage.size)}</span>
          <h2 style="margin:8px 0 8px;font-size:22px;font-weight:500;letter-spacing:-0.02em">Stage ${stage.stage}: ${esc(stage.title)}</h2>
          <p style="margin:0;color:var(--text-secondary);max-width:70ch">${esc(stage.whyAddNow)}</p>
        </div>
        <div style="min-width:168px">
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;text-align:right" class="num">Completion <strong style="color:var(--text-primary);font-weight:500">${pct}%</strong></div>
          <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:20px">
        ${stage.techs.map(t => `<span class="quiet-tag">${esc(t)}</span>`).join('')}
      </div>

      ${renderAnimPlayerHtml(stage.animation)}

      <h3 style="margin:24px 0 8px;font-size:15px;font-weight:500">Build checklist</h3>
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
          <div class="code-box-head"><span>Folder structure</span></div>
          <pre><code>${esc(stage.folderTree)}</code></pre>
        </div>
        <div class="code-box">
          <div class="code-box-head">
            <span>${esc(stage.starterFile)}</span>
            <button class="copy-btn" data-copy-id="stageCode">Copy</button>
          </div>
          <pre id="stageCode"><code>${esc(stage.starterCode)}</code></pre>
        </div>
      </div>

      <div class="callout" style="margin-top:20px;margin-bottom:0">
        <div>
          <strong>Stage ${stage.stage} milestone</strong>
          <p>${esc(stage.milestone)}</p>
        </div>
        ${stage.stage < PROJECT_STAGES.length
          ? `<button class="btn btn-primary btn-sm" data-open-stage="${stage.stage + 1}">Stage ${stage.stage + 1}${icon('arrowRight', 14)}</button>`
          : `<span class="quiet-tag pos">Final stage</span>`}
      </div>
    </section>
  `;
}

function renderRoadmapView() {
  const phaseInfo = [
    { num: 1, title: 'Phase 1 · Foundation', goal: 'Core Java language, memory model, testing, and data structures.', stage: 1 },
    { num: 2, title: 'Phase 2 · Data and backend', goal: 'PostgreSQL internals, Spring Boot architecture, and REST API design.', stage: 2 },
    { num: 3, title: 'Phase 3 · Distributed systems', goal: 'Microservices boundaries, resilience, tracing, and Apache Kafka.', stage: 4 },
    { num: 4, title: 'Phase 4 · Cloud and delivery', goal: 'Docker images, Kubernetes orchestration, CI/CD pipelines, and AWS.', stage: 6 }
  ];

  return `
    <div class="section-head" style="margin-top:0">
      <div>
        <h1>Learning roadmap</h1>
        <p>Follow the phases sequentially. Each phase unlocks the corresponding ShopStream stage.</p>
      </div>
    </div>

    <div class="callout">
      <div>
        <strong>Local Java setup (macOS)</strong>
        <p>Install Temurin 21 and Maven when you start running the ShopStream Java code locally: <code class="mono" style="color:var(--text-primary)">brew install --cask temurin@21 && brew install maven</code></p>
      </div>
      <button class="copy-btn" data-copy-text="brew install --cask temurin@21 && brew install maven">Copy</button>
    </div>

    <div class="roadmap-list">
      ${phaseInfo.map(ph => {
        const tracks = ALL_TRACKS.filter(t => t.phaseNum === ph.num);
        return `
          <div class="roadmap-phase">
            <div class="roadmap-phase-head">
              <div>
                <h2>${esc(ph.title)}</h2>
                <p>${esc(ph.goal)}</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-open-stage="${ph.stage}">Stage ${ph.stage}${icon('arrowRight', 14)}</button>
            </div>
            <div class="roadmap-chips">
              ${tracks.map(t => {
                const d = countTrackDone(t);
                return `<button class="roadmap-chip" data-track="${t.id}">${trackIcon(t.id, 15)}<span>${esc(t.title)}</span><span class="nav-count">${d}/${t.topics.length}</span></button>`;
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
      if (playBtn) playBtn.innerHTML = `${icon('play', 14)}Play`;
      updateAnimStageDom();
      if (isAudioEnabled()) speakCurrentStep({ autoAdvance: false });
    };
    if (nextBtn) nextBtn.onclick = () => {
      ui.animPlaying = false;
      stopAnim();
      ui.animStep = (ui.animStep + 1) % anim.steps.length;
      if (playBtn) playBtn.innerHTML = `${icon('play', 14)}Play`;
      updateAnimStageDom();
      if (isAudioEnabled()) speakCurrentStep({ autoAdvance: false });
    };
    if (resetBtn) resetBtn.onclick = () => {
      ui.animStep = 0;
      updateAnimStageDom();
      if (isAudioEnabled()) speakCurrentStep({ autoAdvance: ui.animPlaying });
    };
    if (playBtn) playBtn.onclick = () => {
      ui.animPlaying = !ui.animPlaying;
      playBtn.innerHTML = `${icon(ui.animPlaying ? 'pause' : 'play', 14)}${ui.animPlaying ? 'Pause' : 'Play'}`;
      if (ui.animPlaying) startAnimLoop({ speakNow: true });
      else stopAnim();
    };
    const audioBtn = document.getElementById('animAudioBtn');
    if (audioBtn) audioBtn.onclick = () => {
      const next = !isAudioEnabled();
      setAudioEnabled(next);
      audioBtn.classList.toggle('btn-audio-on', next);
      audioBtn.classList.toggle('btn-ghost', !next);
      audioBtn.innerHTML = `${icon(next ? 'volumeOn' : 'volumeOff', 14)}${next ? 'Audio on' : 'Audio off'}`;
      if (next) {
        showToast('Audio narration enabled');
        ui.animPlaying = true;
        if (playBtn) playBtn.innerHTML = `${icon('pause', 14)}Pause`;
        startAnimLoop({ speakNow: true });
      } else {
        showToast('Audio narration muted');
        if (ui.animPlaying) startAnimLoop({ speakNow: false });
      }
    };
    const voiceSel = document.getElementById('animVoiceSel');
    if (voiceSel) voiceSel.onchange = (e) => {
      setSelectedVoiceName(e.target.value);
      if (isAudioEnabled()) speakCurrentStep({ autoAdvance: ui.animPlaying });
    };
    if (speedSel) speedSel.onchange = (e) => {
      ui.animSpeed = Number(e.target.value) || 1;
      if (ui.animPlaying) startAnimLoop({ speakNow: isAudioEnabled() });
    };
    startAnimLoop({ speakNow: false });
  }

  const speakDefBtn = document.getElementById('speakDefBtn');
  if (speakDefBtn && ui.topicId) {
    speakDefBtn.onclick = () => {
      const topic = findTopic(ui.trackId, ui.topicId);
      if (!topic?.definition) return;
      stopAnim();
      const text = `${topic.title}. Definition: ${topic.definition}${topic.analogy ? ` Real life analogy: ${topic.analogy}` : ''}`;
      speakText(text, { rate: ui.animSpeed });
      showToast('Reading definition and analogy');
    };
  }

  const speakGuideBtn = document.getElementById('speakGuideBtn');
  if (speakGuideBtn && ui.topicId) {
    speakGuideBtn.onclick = () => {
      const topic = findTopic(ui.trackId, ui.topicId);
      if (!topic?.deepGuide?.steps?.length) return;
      stopAnim();
      const fullScript = `${topic.title}. ${topic.deepGuide.steps.join('. ')}`;
      speakText(fullScript, { rate: ui.animSpeed });
      showToast('Reading step-by-step explanation');
    };
  }

  const toggleBtn = document.getElementById('toggleCompleteBtn');
  if (toggleBtn && ui.topicId) {
    toggleBtn.onclick = () => {
      const idx = appState.completedTopics.indexOf(ui.topicId);
      if (idx >= 0) {
        appState.completedTopics.splice(idx, 1);
        showToast('Marked incomplete');
      } else {
        appState.completedTopics.push(ui.topicId);
        showToast('Lesson completed');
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

document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) { navigate({ view: navBtn.dataset.nav }); return; }
  const trackBtn = e.target.closest('[data-track]');
  if (trackBtn) { navigate({ view: 'track', trackId: trackBtn.dataset.track, topicId: null }); return; }
  const topicBtn = e.target.closest('[data-open-topic]');
  if (topicBtn) {
    const [trackId, topicId] = topicBtn.dataset.openTopic.split(':');
    searchModalEl.hidden = true;
    navigate({ view: 'topic', trackId, topicId, pillarTab: 'importance' });
    return;
  }
  const stageBtn = e.target.closest('[data-open-stage]');
  if (stageBtn) { navigate({ view: 'projects', projectStage: Number(stageBtn.dataset.openStage) }); return; }
  const phaseBtn = e.target.closest('[data-phase]');
  if (phaseBtn) { ui.phaseFilter = phaseBtn.dataset.phase; render(); return; }
  const levelBtn = e.target.closest('[data-level]');
  if (levelBtn) { ui.levelFilter = levelBtn.dataset.level; render(); return; }
  const pillarBtn = e.target.closest('[data-pillar]');
  if (pillarBtn) { ui.pillarTab = pillarBtn.dataset.pillar; render(); return; }
  const dotBtn = e.target.closest('[data-anim-dot]');
  if (dotBtn) {
    ui.animPlaying = false;
    stopAnim();
    ui.animStep = Number(dotBtn.dataset.animDot);
    const playBtn = document.getElementById('animPlayBtn');
    if (playBtn) playBtn.innerHTML = `${icon('play', 14)}Play`;
    updateAnimStageDom();
    if (isAudioEnabled()) speakCurrentStep({ autoAdvance: false });
    return;
  }
  const quizBtn = e.target.closest('[data-quiz-idx]');
  if (quizBtn && ui.topicId) {
    const idx = Number(quizBtn.dataset.quizIdx);
    appState.quizAnswers[ui.topicId] = idx;
    const tp = findTopic(ui.trackId, ui.topicId);
    if (tp && idx === tp.quiz.correctIndex && !appState.completedTopics.includes(ui.topicId)) {
      appState.completedTopics.push(ui.topicId);
      showToast('Correct, lesson marked complete');
    }
    saveState();
    render();
    return;
  }
  const copyIdBtn = e.target.closest('[data-copy-id]');
  if (copyIdBtn) {
    const el = document.getElementById(copyIdBtn.dataset.copyId);
    if (el) navigator.clipboard?.writeText(el.innerText).then(() => showToast('Copied to clipboard')).catch(() => showToast('Select text to copy'));
    return;
  }
  const copyTxtBtn = e.target.closest('[data-copy-text]');
  if (copyTxtBtn) {
    navigator.clipboard?.writeText(copyTxtBtn.dataset.copyText).then(() => showToast('Copied command')).catch(() => showToast('Select text to copy'));
  }
});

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

function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) { searchModalEl.hidden = true; return; }
  const hits = ALL_TOPICS.filter(tp =>
    tp.title.toLowerCase().includes(q) ||
    tp.summary.toLowerCase().includes(q) ||
    tp.trackTitle.toLowerCase().includes(q) ||
    tp.pillars.why.toLowerCase().includes(q)
  );
  document.getElementById('searchModalTitle').textContent = `Results (${hits.length})`;
  searchResultsEl.innerHTML = hits.length
    ? hits.map(h => `
        <button class="search-hit" data-open-topic="${h.trackId}:${h.id}">
          <strong>${esc(h.title)}</strong>
          <small>${esc(h.trackTitle)} · ${displayTier(h.level)}</small>
        </button>`).join('')
    : `<div style="padding:20px;color:var(--text-muted);text-align:center;font-size:13px">No matching topics for "${esc(query)}"</div>`;
  searchModalEl.hidden = false;
}

searchInputEl.addEventListener('input', (e) => runSearch(e.target.value));
document.getElementById('closeSearchModal').onclick = () => { searchModalEl.hidden = true; };
searchModalEl.addEventListener('click', (e) => { if (e.target === searchModalEl) searchModalEl.hidden = true; });
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInputEl.focus(); }
  if (e.key === 'Escape') searchModalEl.hidden = true;
});

onSpeakingStateChange((speaking) => {
  const audioBtn = document.getElementById('animAudioBtn');
  if (audioBtn) audioBtn.classList.toggle('is-speaking', speaking);
});

onVoicesChanged(() => {
  const voiceSel = document.getElementById('animVoiceSel');
  if (!voiceSel) return;
  const voices = getEnglishVoices();
  const sel = voices.some(v => v.name === getSelectedVoiceName()) ? getSelectedVoiceName() : (voices[0]?.name || '');
  if (!voices.length) return;
  voiceSel.innerHTML = voices.map(v => `<option value="${esc(v.name)}" ${v.name === sel ? 'selected' : ''}>${esc(formatVoiceLabel(v))}</option>`).join('');
});

render();
