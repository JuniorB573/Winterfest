import { ASSISTANT_FAQ, DEFAULT_CLOUDFLARE_WORKER_URL, askAssistant } from '../assistantKnowledge.js';
import { COUNTRIES } from '../countries.js';
import { getState, loc, setState, t } from '../store.js';
import { escapeHtml, showToast } from '../ui.js';

let isOpen = false;
let showConfig = false;
let isSending = false;
let chatMessages = [];

function ensureGreeting(lang) {
  if (chatMessages.length > 0) return;
  const isFr = String(lang || 'fr').startsWith('fr');
  chatMessages.push({
    role: 'bot',
    text: isFr
      ? 'Bonjour ! Je suis l’assistant NordSecours. Posez-moi une question sur le fonctionnement de la plateforme ou choisissez une question rapide ci-dessous.'
      : 'Hello! I am the NordSecours assistant. Ask me how any feature works or tap a quick question below.',
    source: 'local',
  });
}

export function renderAssistantWidget() {
  const root = document.getElementById('assistant-root');
  if (!root) return;

  const state = getState();
  const baseLang = String(state.lang || 'fr').startsWith('fr') ? 'fr' : 'en';
  ensureGreeting(state.lang);

  const hasWorker = Boolean(
    (state.assistantWorkerUrl || DEFAULT_CLOUDFLARE_WORKER_URL || '').trim()
  );

  const quickChipsHtml = ASSISTANT_FAQ.map(
    (item) => `
      <button class="assistant-chip" type="button" data-faq-id="${escapeHtml(item.id)}">
        ${escapeHtml(item.chip[baseLang] || item.chip.en)}
      </button>
    `
  ).join('');

  const messagesHtml = chatMessages
    .map(
      (msg) => `
      <div class="assistant-msg assistant-msg--${msg.role}">
        <div class="assistant-msg__bubble">${escapeHtml(msg.text)}</div>
      </div>
    `
    )
    .join('');

  root.innerHTML = `
    ${
      isOpen
        ? `
      <section class="assistant-panel" role="dialog" aria-label="${escapeHtml(t('assistantTitle'))}">
        <header class="assistant-panel__head">
          <div>
            <div class="row-wrap" style="gap:6px;">
              <strong>🤖 ${escapeHtml(t('assistantTitle'))}</strong>
              <span class="badge ${hasWorker ? 'badge--success' : 'badge--info'}" style="font-size:0.68rem;">
                ${escapeHtml(hasWorker ? t('assistantModeCloudflare') : t('assistantModeLocal'))}
              </span>
            </div>
            <div class="muted" style="font-size:0.74rem;">${escapeHtml(t('assistantSubtitle'))}</div>
          </div>
          <div class="row-wrap" style="gap:4px;">
            <button id="assistant-toggle-cfg" class="btn btn--ghost btn--sm" type="button" title="${escapeHtml(t('assistantConfigTitle'))}">⚙️</button>
            <button id="assistant-close" class="btn btn--ghost btn--sm" type="button" aria-label="Close">✕</button>
          </div>
        </header>

        ${
          showConfig
            ? `
          <form id="assistant-cfg-form" class="assistant-cfg">
            <label for="assistant-worker-url" style="font-size:0.76rem;font-weight:700;">${escapeHtml(t('assistantWorkerLabel'))}</label>
            <div class="row-between" style="gap:6px;margin-top:4px;">
              <input id="assistant-worker-url" class="form-control mono" style="font-size:0.78rem;padding:6px 8px;" type="url" value="${escapeHtml(state.assistantWorkerUrl || '')}" placeholder="https://nordsecours-ai.votre-compte.workers.dev" />
              <button class="btn btn--primary btn--sm nowrap" type="submit">${escapeHtml(t('assistantSaveWorkerBtn'))}</button>
            </div>
            <div class="muted" style="font-size:0.71rem;margin-top:4px;">${escapeHtml(t('assistantWorkerHint'))}</div>
          </form>
        `
            : ''
        }

        <div class="assistant-chips">${quickChipsHtml}</div>

        <div id="assistant-messages" class="assistant-messages">
          ${messagesHtml}
          ${isSending ? `<div class="assistant-msg assistant-msg--bot"><div class="assistant-msg__bubble muted">...</div></div>` : ''}
        </div>

        <form id="assistant-form" class="assistant-form">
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
    renderAssistantWidget();
  });

  root.querySelector('#assistant-toggle-cfg')?.addEventListener('click', () => {
    showConfig = !showConfig;
    renderAssistantWidget();
  });

  root.querySelector('#assistant-cfg-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = root.querySelector('#assistant-worker-url').value.trim();
    setState({ assistantWorkerUrl: url });
    showConfig = false;
    showToast(t('assistantWorkerSaved'));
    renderAssistantWidget();
  });

  const submitQuestion = async (questionText) => {
    const clean = String(questionText || '').trim();
    if (!clean || isSending) return;

    chatMessages.push({ role: 'user', text: clean });
    isSending = true;
    renderAssistantWidget();

    const s = getState();
    const country = COUNTRIES[s.countryCode] || COUNTRIES.INTL;
    const reply = await askAssistant({
      question: clean,
      lang: s.lang,
      workerUrl: s.assistantWorkerUrl,
      context: {
        activeTab: s.activeTab,
        country: loc(country.name),
        city: s.customLocation?.city || country.mapProfile?.city || '',
        reportsCount: s.markers.length,
        responderUnlocked: s.responderUnlocked,
      },
    });

    chatMessages.push({ role: 'bot', text: reply.answer, source: reply.source });
    isSending = false;
    renderAssistantWidget();
  };

  root.querySelectorAll('[data-faq-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-faq-id');
      const item = ASSISTANT_FAQ.find((f) => f.id === id);
      if (!item) return;
      const q = item.question[baseLang] || item.question.en;
      const a = item.answer[baseLang] || item.answer.en;
      chatMessages.push({ role: 'user', text: q });
      chatMessages.push({ role: 'bot', text: a, source: 'local' });
      renderAssistantWidget();
    });
  });

  root.querySelector('#assistant-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#assistant-input');
    const val = input?.value || '';
    if (input) input.value = '';
    submitQuestion(val);
  });
}
