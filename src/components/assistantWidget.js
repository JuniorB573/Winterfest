import { ASSISTANT_FAQ, DEFAULT_CLOUDFLARE_WORKER_URL, askAssistant } from '../assistantKnowledge.js';
import { COUNTRIES, LANGUAGES } from '../countries.js';
import { getState, loc, setState, t } from '../store.js';
import { speakText, stopSpeaking } from '../speech.js';
import { escapeHtml, showToast } from '../ui.js';

let isOpen = false;
let isSending = false;
let chatMessages = [{ id: 'msg-greeting', kind: 'greeting', role: 'bot', text: '' }];

function resolveBaseLang(lang) {
  const base = String(lang || 'en').split('-')[0].toLowerCase();
  return ['fr', 'en', 'de', 'nl', 'it'].includes(base) ? base : 'en';
}

function getMessageText(msg, baseLang) {
  if (msg.kind === 'greeting') {
    return t('assistantGreeting');
  }
  if (msg.faqId) {
    const item = ASSISTANT_FAQ.find((f) => f.id === msg.faqId);
    if (item) {
      return msg.role === 'user'
        ? item.question[baseLang] || item.question.en
        : item.answer[baseLang] || item.answer.en;
    }
  }
  return msg.text || '';
}

function speakBotReplyIfEnabled(msg) {
  const s = getState();
  if (!s.assistantVoiceMode || !msg) return;
  const text = getMessageText(msg, resolveBaseLang(s.lang));
  if (!text) return;
  speakText(text, {
    id: msg.id,
    lang: s.lang,
    onUnavailable: () => showToast(t('toastSpeechUnsupported')),
  });
}

export function renderAssistantWidget() {
  const root = document.getElementById('assistant-root');
  if (!root) return;

  const state = getState();
  const baseLang = resolveBaseLang(state.lang);

  const quickChipsHtml = ASSISTANT_FAQ.map(
    (item) => `
      <button class="assistant-chip" type="button" data-faq-id="${escapeHtml(item.id)}">
        ${escapeHtml(item.chip[baseLang] || item.chip.en)}
      </button>
    `
  ).join('');

  const messagesHtml = chatMessages
    .map((msg) => {
      const displayText = getMessageText(msg, baseLang);
      return `
        <div class="assistant-msg assistant-msg--${msg.role}">
          <div class="assistant-msg__bubble">
            <span>${escapeHtml(displayText)}</span>
            ${
              msg.role === 'bot'
                ? `<button class="assistant-msg__speak" type="button" data-speak-id="${escapeHtml(msg.id)}" data-speak-text="${escapeHtml(displayText)}" data-label-play="${escapeHtml(t('listenBtn'))}" data-label-stop="${escapeHtml(t('stopListenBtn'))}" data-speak-compact="1" title="${escapeHtml(t('listenBtn'))}" aria-label="${escapeHtml(t('listenBtn'))}">🔊</button>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');

  const isCloudflareActive = Boolean(
    String(DEFAULT_CLOUDFLARE_WORKER_URL || '').trim() && navigator.onLine !== false
  );

  root.innerHTML = `
    ${
      isOpen
        ? `
      <section class="assistant-panel" role="dialog" aria-label="${escapeHtml(t('assistantTitle'))}">
        <header class="assistant-panel__head">
          <div>
            <div class="row-wrap" style="gap:6px;">
              <strong>🤖 ${escapeHtml(t('assistantTitle'))}</strong>
              <span class="badge ${isCloudflareActive ? 'badge--success' : 'badge--info'}" style="font-size:0.68rem;">
                ${escapeHtml(isCloudflareActive ? t('assistantModeCloudflare') : t('assistantModeLocal'))}
              </span>
            </div>
            <div class="muted" style="font-size:0.74rem;">${escapeHtml(t('assistantSubtitle'))}</div>
          </div>
          <div class="row-wrap" style="gap:4px;">
            <button id="assistant-voice-toggle" class="btn btn--sm ${state.assistantVoiceMode ? 'btn--primary' : 'btn--ghost'}" type="button" title="${escapeHtml(state.assistantVoiceMode ? t('assistantVoiceOn') : t('assistantVoiceOff'))}">
              ${state.assistantVoiceMode ? '🔊' : '🔇'}
            </button>
            <button id="assistant-close" class="btn btn--ghost btn--sm" type="button" aria-label="${escapeHtml(t('closeLabel'))}">✕</button>
          </div>
        </header>

        <div class="assistant-chips">${quickChipsHtml}</div>

        <div id="assistant-messages" class="assistant-messages">
          ${messagesHtml}
        </div>

        <form id="assistant-form" class="assistant-form" novalidate>
          <input id="assistant-input" class="form-control" type="text" placeholder="${escapeHtml(t('assistantInputPlaceholder'))}" required ${isSending ? 'disabled' : ''} />
          <button class="btn btn--primary btn--sm nowrap" type="submit" ${isSending ? 'disabled' : ''}>${escapeHtml(t('assistantSendBtn'))}</button>
        </form>
      </section>
    `
        : ''
    }

    <button id="assistant-fab" class="assistant-fab ${isOpen ? 'is-open' : ''}" type="button" aria-label="${escapeHtml(t('assistantTitle'))}" title="${escapeHtml(t('assistantTitle'))}">
      <span class="assistant-fab__icon" aria-hidden="true">🤖</span>
    </button>
  `;

  const msgContainer = root.querySelector('#assistant-messages');
  if (msgContainer) {
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  root.querySelector('#assistant-fab')?.addEventListener('click', () => {
    isOpen = !isOpen;
    renderAssistantWidget();
    if (isOpen) {
      root.querySelector('#assistant-input')?.focus();
    }
  });

  root.querySelector('#assistant-close')?.addEventListener('click', () => {
    isOpen = false;
    stopSpeaking();
    renderAssistantWidget();
  });

  root.querySelector('#assistant-voice-toggle')?.addEventListener('click', () => {
    const next = !getState().assistantVoiceMode;
    if (!next) stopSpeaking();
    setState({ assistantVoiceMode: next });
    showToast(next ? t('assistantVoiceOn') : t('assistantVoiceOff'));
  });

  root.querySelectorAll('[data-faq-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const faqId = btn.getAttribute('data-faq-id');
      const now = Date.now();
      chatMessages.push({ id: `u-${now}`, role: 'user', faqId });
      const botMsg = { id: `b-${now + 1}`, role: 'bot', faqId };
      chatMessages.push(botMsg);
      renderAssistantWidget();
      speakBotReplyIfEnabled(botMsg);
    });
  });

  root.querySelector('#assistant-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSending) return;
    const input = root.querySelector('#assistant-input');
    const clean = (input?.value || '').trim();
    if (!clean) return;
    if (input) input.value = '';

    const s = getState();
    const country = COUNTRIES[s.countryCode] || COUNTRIES.INTL;
    const langObj = LANGUAGES[s.lang] || LANGUAGES['en-CA'];
    const hasEndpoint = Boolean(String(DEFAULT_CLOUDFLARE_WORKER_URL || '').trim());

    if (hasEndpoint) {
      isSending = true;
      chatMessages.push({ id: `u-${Date.now()}`, role: 'user', text: clean });
      renderAssistantWidget();
      const reply = await askAssistant({
        question: clean,
        lang: s.lang,
        langName: `${langObj.nativeName} (${langObj.label})`,
        context: {
          activeTab: s.activeTab,
          country: loc(country.name),
          city: s.customLocation?.city || country.mapProfile?.city || '',
          reportsCount: s.markers.length,
        },
      });
      isSending = false;
      const botMsg = { id: `b-${Date.now() + 1}`, role: 'bot', text: reply.answer };
      chatMessages.push(botMsg);
      renderAssistantWidget();
      speakBotReplyIfEnabled(botMsg);
    } else {
      const reply = await askAssistant({ question: clean, lang: s.lang });
      const now = Date.now();
      chatMessages.push({ id: `u-${now}`, role: 'user', text: clean });
      const botMsg = { id: `b-${now + 1}`, role: 'bot', text: reply.answer };
      chatMessages.push(botMsg);
      renderAssistantWidget();
      speakBotReplyIfEnabled(botMsg);
    }
  });
}
