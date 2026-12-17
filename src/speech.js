import { escapeHtml } from './ui.js';

let activeSpeechId = null;
const speechListeners = new Set();
let cachedVoices = [];

const LOCALE_SPEECH_FALLBACKS = {
  'en-CA': ['en-CA', 'en-US', 'en-GB', 'en'],
  'en-US': ['en-US', 'en-CA', 'en-GB', 'en'],
  'en-GB': ['en-GB', 'en-US', 'en-CA', 'en'],
  'fr-FR': ['fr-FR', 'fr-CA', 'fr-BE', 'fr-CH', 'fr'],
  'fr-CA': ['fr-CA', 'fr-FR', 'fr'],
  'fr-BE': ['fr-BE', 'fr-FR', 'fr'],
  'fr-CH': ['fr-CH', 'fr-FR', 'fr'],
  'de-CH': ['de-CH', 'de-DE', 'de-AT', 'de'],
  'nl-BE': ['nl-BE', 'nl-NL', 'nl'],
  'it-CH': ['it-CH', 'it-IT', 'it'],
};

const DEFAULT_TTS_LANG = {
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  nl: 'nl-NL',
  it: 'it-IT',
};

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

function refreshVoices() {
  if (!isSpeechSupported()) return [];
  const list = window.speechSynthesis.getVoices?.() || [];
  if (list.length) cachedVoices = list;
  return cachedVoices;
}

function pickVoiceForLang(lang) {
  const voices = refreshVoices();
  const target = String(lang || 'en-US');
  const base = target.split('-')[0].toLowerCase();
  const candidates = LOCALE_SPEECH_FALLBACKS[target] || [target, DEFAULT_TTS_LANG[base] || base, base];

  for (const code of candidates) {
    const lower = code.toLowerCase();
    const exact = voices.find((v) => v.lang.toLowerCase() === lower);
    if (exact) return { voice: exact, langTag: exact.lang };
  }
  const byBase = voices.find((v) => v.lang.toLowerCase().startsWith(base));
  if (byBase) return { voice: byBase, langTag: byBase.lang };

  return { voice: null, langTag: candidates[0] || DEFAULT_TTS_LANG[base] || target };
}

export function getActiveSpeechId() {
  return activeSpeechId;
}

function cleanSpeechText(raw) {
  return String(raw || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/[•|]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function notifySpeechState() {
  if (typeof document !== 'undefined') {
    document.querySelectorAll('[data-speak-id]').forEach((btn) => {
      const id = btn.getAttribute('data-speak-id');
      const isPlaying = Boolean(activeSpeechId && id === activeSpeechId);
      btn.classList.toggle('is-speaking', isPlaying);
      const playLabel = btn.getAttribute('data-label-play') || 'Listen';
      const stopLabel = btn.getAttribute('data-label-stop') || 'Stop';
      const compact = btn.hasAttribute('data-speak-compact');
      if (compact) {
        btn.textContent = isPlaying ? '⏹️' : '🔊';
      } else {
        btn.textContent = isPlaying ? `⏹️ ${stopLabel}` : `🔊 ${playLabel}`;
      }
      btn.setAttribute('aria-label', isPlaying ? stopLabel : playLabel);
      btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    });
  }
  speechListeners.forEach((fn) => fn(activeSpeechId));
}

export function subscribeSpeech(fn) {
  speechListeners.add(fn);
  return () => speechListeners.delete(fn);
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
  if (activeSpeechId !== null) {
    activeSpeechId = null;
    notifySpeechState();
  }
}

export function speakText(rawText, { id = null, lang = 'en-US', onUnavailable } = {}) {
  if (!isSpeechSupported()) {
    onUnavailable?.();
    return false;
  }

  if (id && activeSpeechId === id && window.speechSynthesis.speaking) {
    stopSpeaking();
    return false;
  }

  const text = cleanSpeechText(rawText);
  if (!text) return false;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const { voice, langTag } = pickVoiceForLang(lang);
  utterance.lang = langTag;
  utterance.rate = 1;
  if (voice) {
    utterance.voice = voice;
  }

  const speechToken = id || `speech-${Date.now()}`;
  activeSpeechId = speechToken;
  notifySpeechState();

  const clearIfCurrent = () => {
    if (activeSpeechId === speechToken) {
      activeSpeechId = null;
      notifySpeechState();
    }
  };
  utterance.onend = clearIfCurrent;
  utterance.onerror = clearIfCurrent;

  window.speechSynthesis.speak(utterance);
  return true;
}

export function listenButtonHtml({
  id,
  text,
  playLabel,
  stopLabel,
  compact = false,
  extraClass = '',
}) {
  const isPlaying = Boolean(activeSpeechId && activeSpeechId === id);
  const content = compact
    ? isPlaying
      ? '⏹️'
      : '🔊'
    : `${isPlaying ? '⏹️' : '🔊'} ${escapeHtml(isPlaying ? stopLabel : playLabel)}`;

  return `<button class="btn btn--ghost btn--sm btn-listen ${isPlaying ? 'is-speaking' : ''} ${extraClass}" type="button" data-speak-id="${escapeHtml(id)}" data-speak-text="${escapeHtml(text)}" data-label-play="${escapeHtml(playLabel)}" data-label-stop="${escapeHtml(stopLabel)}" ${compact ? 'data-speak-compact="1"' : ''} aria-label="${escapeHtml(isPlaying ? stopLabel : playLabel)}" aria-pressed="${isPlaying ? 'true' : 'false'}">${content}</button>`;
}

export function initSpeechDelegation({ getLang, onUnavailable }) {
  if (typeof document === 'undefined') return;
  if (isSpeechSupported()) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-speak-id]');
    if (!btn) return;
    e.stopPropagation();
    const id = btn.getAttribute('data-speak-id');
    const text = btn.getAttribute('data-speak-text') || '';
    speakText(text, {
      id,
      lang: getLang(),
      onUnavailable,
    });
  });
}
