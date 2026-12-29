// Voice Narration Engine for JavaVerse (Browser Web Speech API)
// Zero external MP3 dependencies, works offline & on GitHub Pages, syncs step advancement to speech end.

const PREF_KEY = 'javaverse_audio_prefs_v1';

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    return { enabled: Boolean(p.enabled), voiceName: p.voiceName || '' };
  } catch {
    return { enabled: false, voiceName: '' };
  }
}

function savePrefs(prefs) {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {}
}

const prefs = loadPrefs();
let cachedVoices = [];
let activeUtterance = null;

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function isAudioEnabled() {
  return prefs.enabled && isSpeechSupported();
}

export function setAudioEnabled(on) {
  prefs.enabled = Boolean(on);
  savePrefs(prefs);
  if (!prefs.enabled) stopSpeaking();
  return prefs.enabled;
}

export function getSelectedVoiceName() {
  return prefs.voiceName;
}

export function setSelectedVoiceName(name) {
  prefs.voiceName = name || '';
  savePrefs(prefs);
}

export function getEnglishVoices() {
  if (!isSpeechSupported()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  if (all.length) cachedVoices = all;
  const source = all.length ? all : cachedVoices;
  const english = source.filter(v => /^en(-|_|$)/i.test(v.lang));
  return (english.length ? english : source).slice(0, 20);
}

function pickBestVoice() {
  const list = getEnglishVoices();
  if (!list.length) return null;
  if (prefs.voiceName) {
    const exact = list.find(v => v.name === prefs.voiceName);
    if (exact) return exact;
  }
  const preferred = [
    /Google US English/i,
    /Samantha/i,
    /Ava/i,
    /Zoe/i,
    /Daniel/i,
    /Karen/i,
    /Microsoft Aria/i,
    /Microsoft Jenny/i,
    /Alex/i
  ];
  for (const rx of preferred) {
    const match = list.find(v => rx.test(v.name));
    if (match) return match;
  }
  return list[0];
}

// Clean code syntax and symbols so narration sounds natural and clear
export function cleanForSpeech(text) {
  return String(text ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s*->\s*/g, ' leads to ')
    .replace(/\s*=>\s*/g, ' leads to ')
    .replace(/\s*↔\s*/g, ' and ')
    .replace(/\s*!=\s*/g, ' is not equal to ')
    .replace(/\s*==\s*/g, ' equals ')
    .replace(/\s*<=\s*/g, ' less than or equal to ')
    .replace(/\s*>=\s*/g, ' greater than or equal to ')
    .replace(/::/g, ' double colon ')
    .replace(/[✓✕⭐•·—…]/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {}
}

export function speakText(rawText, { rate = 1, onEnd, onStart } = {}) {
  if (!isSpeechSupported()) return false;
  stopSpeaking();
  const clean = cleanForSpeech(rawText);
  if (!clean) {
    if (onEnd) onEnd();
    return false;
  }
  const utter = new SpeechSynthesisUtterance(clean);
  const voice = pickBestVoice();
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || 'en-US';
  // Keep speech understandable across animation speeds
  utter.rate = Math.max(0.65, Math.min(1.65, rate === 0.5 ? 0.78 : rate === 2 ? 1.45 : rate));
  utter.pitch = 1.0;

  utter.onstart = () => { if (onStart) onStart(); };
  utter.onend = () => {
    if (activeUtterance === utter) {
      activeUtterance = null;
      if (onEnd) onEnd();
    }
  };
  utter.onerror = () => {
    if (activeUtterance === utter) {
      activeUtterance = null;
      if (onEnd) onEnd();
    }
  };

  activeUtterance = utter;
  try {
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    activeUtterance = null;
    return false;
  }
}

export function onVoicesChanged(cb) {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    getEnglishVoices();
    cb();
  });
}
