import { escapeHtml } from './ui.js';

let activeSpeechId = null;
const speechListeners = new Set();

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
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

export function speakText(rawText, { id = null, lang = 'fr-FR', onUnavailable } = {}) {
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
  const targetLang = String(lang || 'fr-FR');
  const baseLang = targetLang.split('-')[0].toLowerCase();
  utterance.lang = targetLang;
  utterance.rate = 1;

  const voices = window.speechSynthesis.getVoices?.() || [];
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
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
