// Smooth Voice Narration Engine for JavaVerse (Browser Web Speech API)
// Features:
// - Smart voice ranking (prioritizes Natural/Enhanced/Premium/Google/Samantha/Ava/Zoe/Daniel over robotic compact voices)
// - Sentence-by-sentence queue with natural breathing pauses (avoids Chrome's ~14s utterance cutoff bug!)
// - Developer-term pronunciation dictionary (SQL -> sequel, K8s -> Kubernetes, JSON -> J-son, etc.)
// - Generation token cancellation so Next/Prev/Pause never fires stale auto-advance callbacks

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
let activeRunId = 0;
let pauseTimer = null;
let speakingCb = null;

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

export function onSpeakingStateChange(cb) {
  speakingCb = cb;
}

function notifySpeaking(active) {
  if (typeof speakingCb === 'function') {
    try { speakingCb(Boolean(active)); } catch {}
  }
}

const NOVELTY_VOICES = /Rishi|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Fred|Good News|Hysterical|Jester|Junior|Kathy|Organ|Pipe|Princess|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley/i;
const UK_FEMALE_RX = /female|kate|serena|martha|libby|sonia|hazel|susan|stephanie|maisie|amy|emma|libby|fiona|charlotte|olivia/i;
const UK_MALE_RX = /\bmale\b|daniel|oliver|arthur|ryan|george|alfie|brian|thomas|harry|jack/i;

function isUkFemale(v) {
  return /^en[-_]GB/i.test(v.lang) && UK_FEMALE_RX.test(v.name || '') && !/\bmale\b/i.test((v.name || '').replace(/female/i, ''));
}

function isUkMale(v) {
  return /^en[-_]GB/i.test(v.lang) && UK_MALE_RX.test(v.name || '') && !/female/i.test(v.name || '');
}

// Score English US & UK voices so the smoothest natural voices always appear first
function scoreVoice(v) {
  const name = v.name || '';
  let s = 0;
  if (/natural|neural|online|premium|enhanced/i.test(name)) s += 100;
  if (/Google UK English Female/i.test(name)) s += 98;
  if (/Google UK English Male/i.test(name)) s += 96;
  if (/Google US English/i.test(name)) s += 94;
  if (/Microsoft (Aria|Jenny|Guy|Sonia|Libby|Ryan)/i.test(name)) s += 90;
  if (/Samantha|Ava|Zoe|Allison|Nicky|Noelle|Evan|Nathan/i.test(name)) s += 82;
  if (/Kate|Serena|Daniel|Oliver|Arthur|Martha/i.test(name)) s += 80;
  if (/^en[-_]GB/i.test(v.lang)) s += 14;
  else if (/^en[-_]US/i.test(v.lang)) s += 12;
  return s;
}

export function formatVoiceLabel(v) {
  if (!v) return 'Default voice';
  const short = (v.name || '')
    .replace(/^Google\s+/i, '')
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s*\(Enhanced\)|\s*\(Premium\)|\s*Online \(Natural\)/gi, '')
    .replace(/UK English\s*/i, '')
    .replace(/US English\s*/i, 'US English')
    .replace(/\s*-\s*English \(.*\)$/i, '')
    .trim();
  if (/^en[-_]GB/i.test(v.lang)) {
    if (/^female$/i.test(short)) return 'UK · Female';
    if (/^male$/i.test(short)) return 'UK · Male';
    if (isUkFemale(v)) return `UK Female · ${short || 'Voice'}`.slice(0, 26);
    if (isUkMale(v)) return `UK Male · ${short || 'Voice'}`.slice(0, 26);
    return `UK · ${short || 'Voice'}`.slice(0, 26);
  }
  if (/^us english$/i.test(short)) return 'US · English';
  return `US · ${short || 'Voice'}`.slice(0, 26);
}

// Strictly return ONLY English (UK Female & Male) and English (United States) voices
export function getEnglishVoices() {
  if (!isSpeechSupported()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  if (all.length) cachedVoices = all;
  const source = all.length ? all : cachedVoices;
  const ukAndUs = source.filter(v => /^en[-_](US|GB)$/i.test(v.lang) && !NOVELTY_VOICES.test(v.name || ''));
  const pool = ukAndUs.length ? ukAndUs : source.filter(v => /^en[-_](US|GB)/i.test(v.lang));
  const fallback = pool.length ? pool : source.filter(v => /^en(-|_|$)/i.test(v.lang));
  return [...fallback].sort((a, b) => scoreVoice(b) - scoreVoice(a)).slice(0, 18);
}

function pickBestVoice() {
  const list = getEnglishVoices();
  if (!list.length) return null;
  if (prefs.voiceName) {
    const exact = list.find(v => v.name === prefs.voiceName);
    if (exact) return exact;
    // Saved voice was outside UK/US (e.g., Rishi en-IN) — reset cleanly to best UK/US voice
    prefs.voiceName = '';
    savePrefs(prefs);
  }
  return list[0];
}

// Developer-friendly text cleanup & pronunciation map so narration sounds human and smooth
export function cleanForSpeech(text) {
  return String(text ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    // File extensions spoken smoothly
    .replace(/\.java\b/gi, ' dot java')
    .replace(/\.sql\b/gi, ' dot sequel')
    .replace(/\.ya?ml\b/gi, ' dot yamel')
    .replace(/\.json\b/gi, ' dot j-son')
    .replace(/\.tf\b/gi, ' dot terraform')
    .replace(/\.txt\b/gi, ' text file')
    // Common operators & symbols
    .replace(/\s*->\s*/g, ' leads to ')
    .replace(/\s*=>\s*/g, ' returns ')
    .replace(/\s*→\s*/g, ' to ')
    .replace(/\s*↔\s*/g, ' and ')
    .replace(/\s*!=\s*/g, ' is not equal to ')
    .replace(/\s*==\s*/g, ' equals ')
    .replace(/\s*<=\s*/g, ' less than or equal to ')
    .replace(/\s*>=\s*/g, ' greater than or equal to ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/::/g, ' double colon ')
    .replace(/\bc\/C\+\+/gi, 'C and C plus plus')
    .replace(/\+/g, ' plus ')
    .replace(/\(\)/g, '')
    // Big-O & units
    .replace(/\bO\(1\)/g, 'O of 1')
    .replace(/\bO\(log\s*n\)/gi, 'O of log n')
    .replace(/\bO\(n\s*log\s*n\)/gi, 'O of n log n')
    .replace(/\bO\(n\^?2|O\(n²\)/gi, 'O of n squared')
    .replace(/\bO\(n\)/g, 'O of n')
    .replace(/~(\d+)/g, 'about $1')
    .replace(/(\d+)\s*ms\b/gi, '$1 milliseconds')
    .replace(/(\d+)\s*MB\b/g, '$1 megabytes')
    .replace(/(\d+)\s*GB\b/g, '$1 gigabytes')
    // Tech acronyms pronounced cleanly
    .replace(/\bPL\/SQL\b/gi, 'P L sequel')
    .replace(/\bNoSQL\b/gi, 'no sequel')
    .replace(/\bSQL\b/g, 'sequel')
    .replace(/\bK8s\b/gi, 'Kubernetes')
    .replace(/\bCI\/CD\b/gi, 'C I, C D')
    .replace(/\bJSON\b/g, 'j-son')
    .replace(/\bYAML\b/g, 'yamel')
    .replace(/\bJWT\b/g, 'J W T')
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bDTOs\b/g, 'D T Os')
    .replace(/\bDTO\b/g, 'D T O')
    .replace(/\bJVM\b/g, 'J V M')
    .replace(/\bJDK\b/g, 'J D K')
    .replace(/\bJRE\b/g, 'J R E')
    .replace(/\bJIT\b/g, 'jit')
    .replace(/\bGC\b/g, 'garbage collector')
    .replace(/\bDLQ\b/g, 'dead letter queue')
    .replace(/\bCDC\b/g, 'C D C')
    .replace(/\bVPC\b/g, 'V P C')
    .replace(/\bALB\b/g, 'A L B')
    .replace(/\bIAM\b/g, 'I A M')
    .replace(/\bRDS\b/g, 'R D S')
    .replace(/\bEKS\b/g, 'E K S')
    .replace(/\bEC2\b/g, 'E C 2')
    .replace(/\bSQS\b/g, 'S Q S')
    .replace(/\bS3\b/g, 'S 3')
    .replace(/\bAZs\b/g, 'availability zones')
    .replace(/\bAZ\b/g, 'availability zone')
    .replace(/\bIaC\b/g, 'infrastructure as code')
    .replace(/\b200 OK\b/g, '200 okay')
    .replace(/\bCLI\b/g, 'command line')
    .replace(/\bAOT\b/g, 'ahead of time')
    .replace(/\bHA\b/g, 'high availability')
    .replace(/\bOS\/CPU\b/gi, 'operating system and processor')
    .replace(/\bC\/C plus plus\b/gi, 'C and C plus plus')
    .replace(/\bC\/C\+\+\b/gi, 'C and C plus plus')
    .replace(/\s*\/\s*/g, ' or ')
    .replace(/[✓✕⭐•·—…]/g, ', ')
    .replace(/\|/g, ', ')
    .replace(/\s*,\s*,+/g, ',')
    .replace(/\s+([.,!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// Split narration into comfortable spoken sentences (~14-26 words) so intonation stays natural
export function splitIntoSentences(text) {
  const clean = cleanForSpeech(text);
  if (!clean) return [];
  const rawParts = clean.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  const chunks = [];
  for (const part of rawParts) {
    if (part.length <= 165) {
      chunks.push(part);
    } else {
      // Gently split overly long sentences on commas/semicolons
      const subs = part.split(/(?<=[,;:])\s+/);
      let buf = '';
      for (const sub of subs) {
        if (!buf) buf = sub;
        else if ((buf + ' ' + sub).length <= 145) buf += ' ' + sub;
        else { chunks.push(buf); buf = sub; }
      }
      if (buf) chunks.push(buf);
    }
  }
  return chunks;
}

export function stopSpeaking() {
  activeRunId++;
  if (pauseTimer) {
    clearTimeout(pauseTimer);
    pauseTimer = null;
  }
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
  notifySpeaking(false);
}

export function speakText(rawText, { rate = 1, onEnd, onStart } = {}) {
  if (!isSpeechSupported()) return false;
  stopSpeaking();
  const sentences = splitIntoSentences(rawText);
  if (!sentences.length) {
    if (onEnd) onEnd();
    return false;
  }

  const runId = activeRunId;
  const voice = pickBestVoice();
  // Slightly warmer, calmer base rate at 1x makes narration noticeably smoother and easier to follow
  const effectiveRate = Math.max(0.68, Math.min(1.55, rate === 0.5 ? 0.74 : rate === 1 ? 0.94 : rate === 1.5 ? 1.24 : 1.44));
  const gapMs = Math.round(240 / Math.max(0.7, rate));

  let idx = 0;
  let started = false;

  const speakNext = () => {
    if (runId !== activeRunId) return;
    if (idx >= sentences.length) {
      notifySpeaking(false);
      if (onEnd) onEnd();
      return;
    }

    const utter = new SpeechSynthesisUtterance(sentences[idx]);
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || 'en-US';
    utter.rate = effectiveRate;
    utter.pitch = 1.0;

    let finished = false;
    const handleDone = () => {
      if (finished || runId !== activeRunId) return;
      finished = true;
      idx++;
      if (idx < sentences.length) {
        pauseTimer = setTimeout(speakNext, gapMs);
      } else {
        notifySpeaking(false);
        if (onEnd) onEnd();
      }
    };

    utter.onstart = () => {
      if (runId !== activeRunId) return;
      if (!started) {
        started = true;
        notifySpeaking(true);
        if (onStart) onStart();
      }
    };
    utter.onend = handleDone;
    utter.onerror = handleDone;

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      handleDone();
    }
  };

  speakNext();
  return true;
}

export function onVoicesChanged(cb) {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    getEnglishVoices();
    cb();
  });
}
