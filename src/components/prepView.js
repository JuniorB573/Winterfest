import { askGemini } from '../aiAssistant.js';
import { COUNTRIES, LANGUAGES, formatTemp } from '../countries.js';
import { FIRST_AID_GUIDES } from '../data.js';
import { computeWindChill, getState, loc, setState, syncActiveWeather, t } from '../store.js';
import { escapeHtml, openModal, showToast } from '../ui.js';

let activeChecklistTab = 'home';
let lastAiAnswer = '';

function windChillRisk(wc) {
  if (wc <= -28) {
    return {
      label: t('wcExtremeLabel'),
      badge: 'badge--danger',
      advice: t('wcExtremeAdvice'),
    };
  }
  if (wc <= -18) {
    return {
      label: t('wcHighLabel'),
      badge: 'badge--warning',
      advice: t('wcHighAdvice'),
    };
  }
  return {
    label: t('wcModLabel'),
    badge: 'badge--info',
    advice: t('wcModAdvice'),
  };
}

function openFirstAidModal(guide) {
  openModal({
    title: `${t('protocolPrefix')} ${loc(guide.title)}`,
    bodyHtml: `
      <div class="stack-md">
        <div class="row-wrap">
          <span class="badge ${guide.badgeClass}">${escapeHtml(loc(guide.urgency))}</span>
          <span class="muted" style="font-size:0.86rem;">${escapeHtml(t('offlineBadge'))}</span>
        </div>
        <p style="margin:0;font-weight:600;">${escapeHtml(loc(guide.summary))}</p>
        <div class="card" style="background:var(--success-soft);border-color:transparent;">
          <strong style="display:block;margin-bottom:6px;">${escapeHtml(t('doStepsTitle'))}</strong>
          <ol style="margin:0;padding-left:18px;" class="stack-sm">
            ${guide.steps.map((s) => `<li>${escapeHtml(loc(s))}</li>`).join('')}
          </ol>
        </div>
        <div class="card" style="background:var(--danger-soft);border-color:transparent;">
          <strong style="display:block;margin-bottom:6px;">${escapeHtml(t('dontStepsTitle'))}</strong>
          <ul style="margin:0;padding-left:18px;" class="stack-sm">
            ${guide.donts.map((d) => `<li>${escapeHtml(loc(d))}</li>`).join('')}
          </ul>
        </div>
      </div>
    `,
  });
}

export function renderPrepView(container) {
  const state = getState();
  const checklists = state.checklists;
  const currentGroup = checklists[activeChecklistTab] || checklists.home;

  const totalItems = Object.values(checklists).reduce((acc, g) => acc + g.items.length, 0);
  const checkedItems = Object.values(checklists).reduce(
    (acc, g) => acc + g.items.filter((i) => i.checked).length,
    0
  );
  const globalPct = totalItems ? Math.round((checkedItems / totalItems) * 100) : 0;

  const wc = computeWindChill(state.weather.tempC, state.weather.windKmh);
  const risk = windChillRisk(wc);

  const checklistTabsHtml = Object.entries(checklists)
    .map(([key, group]) => {
      const done = group.items.filter((i) => i.checked).length;
      return `
        <button class="chip ${activeChecklistTab === key ? 'is-active' : ''}" data-cl-tab="${key}" type="button">
          <span>${group.icon}</span>
          <span>${escapeHtml(loc(group.label))}</span>
          <span class="mono">(${done}/${group.items.length})</span>
        </button>
      `;
    })
    .join('');

  const itemsHtml = currentGroup.items
    .map(
      (item) => `
      <label class="checklist-item ${item.checked ? 'is-checked' : ''}">
        <input type="checkbox" data-cl-item="${escapeHtml(item.id)}" ${item.checked ? 'checked' : ''} />
        <span>${escapeHtml(loc(item.text))}</span>
      </label>
    `
    )
    .join('');

  const guidesHtml = FIRST_AID_GUIDES.map(
    (g) => `
    <article class="card stack-sm">
      <div class="row-between">
        <h3 style="margin:0;font-size:1.03rem;">${escapeHtml(loc(g.title))}</h3>
        <span class="badge ${g.badgeClass}">${escapeHtml(loc(g.urgency))}</span>
      </div>
      <p class="muted" style="margin:0;font-size:0.88rem;">${escapeHtml(loc(g.summary))}</p>
      <button class="btn btn--ghost btn--sm" data-guide-id="${escapeHtml(g.id)}" type="button">
        ${escapeHtml(t('viewProtocolBtn'))}
      </button>
    </article>
  `
  ).join('');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title">${escapeHtml(t('prepTitle'))}</h1>
        <p class="section-desc">${escapeHtml(t('prepDesc'))}</p>
      </div>
      <div class="card" style="min-width:250px;padding:10px 14px;">
        <div class="row-between" style="font-size:0.84rem;margin-bottom:5px;">
          <strong>${escapeHtml(t('prepGlobalScore'))}</strong>
          <span class="mono">${globalPct}% (${checkedItems}/${totalItems})</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar__fill" style="width:${globalPct}%"></div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="stack-md">
        <div class="card stack-md">
          <div class="row-between">
            <h2 style="margin:0;font-size:1.15rem;">${escapeHtml(t('prepChecklistsTitle'))}</h2>
          </div>
          <div class="filter-chips">${checklistTabsHtml}</div>
          <div class="stack-sm">${itemsHtml}</div>
          <form id="add-cl-form" class="row-between" style="margin-top:4px;">
            <input id="new-cl-input" class="form-control" type="text" placeholder="${escapeHtml(t('prepAddPlaceholder'))}" required />
            <button class="btn btn--primary" type="submit">${escapeHtml(t('prepAddBtn'))}</button>
          </form>
        </div>

        <div class="card stack-sm">
          <div class="row-between">
            <h2 style="margin:0;font-size:1.1rem;">${escapeHtml(t('aiCardTitle'))}</h2>
          </div>
          <p class="muted" style="margin:0;font-size:0.82rem;">${escapeHtml(t('aiCardDesc'))}</p>
          <form id="ai-key-form" class="row-between">
            <input id="ai-key-input" class="form-control mono" type="password" value="${escapeHtml(state.geminiApiKey || '')}" placeholder="${escapeHtml(t('aiKeyPlaceholder'))}" />
            <button class="btn btn--ghost btn--sm nowrap" type="submit">${escapeHtml(t('aiSaveKeyBtn'))}</button>
          </form>
          <form id="ai-ask-form" class="row-between">
            <input id="ai-prompt-input" class="form-control" type="text" placeholder="${escapeHtml(t('aiPromptPlaceholder'))}" required />
            <button class="btn btn--primary btn--sm nowrap" type="submit">${escapeHtml(t('aiAskBtn'))}</button>
          </form>
          <div id="ai-response-box" class="card" style="background:var(--bg);padding:10px;font-size:0.86rem;white-space:pre-wrap;${lastAiAnswer ? '' : 'display:none;'}">${escapeHtml(lastAiAnswer)}</div>
        </div>
      </section>

      <section class="stack-md">
        <div class="card stack-md">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row-wrap">
              <h2 style="margin:0;font-size:1.15rem;">${escapeHtml(t('windChillTitle'))}</h2>
              <span class="badge ${state.weather.isLive ? 'badge--success' : 'badge--neutral'}">
                ${escapeHtml(state.weather.isLive ? t('weatherLiveBadge') : t('weatherManualBadge'))}
              </span>
            </div>
            <div class="row-wrap">
              <button id="btn-sync-weather" class="btn btn--ghost btn--sm" type="button">${escapeHtml(t('weatherSyncBtn'))}</button>
              <span id="wc-badge" class="badge ${risk.badge}">${escapeHtml(t('feelsLike'))} ${escapeHtml(formatTemp(wc, state.countryCode))}</span>
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group" style="margin:0;">
              <label for="input-temp">${escapeHtml(t('outsideTemp'))} <span id="wc-temp-val" class="mono">${escapeHtml(formatTemp(state.weather.tempC, state.countryCode))}</span></label>
              <div class="stepper-control">
                <button id="btn-temp-dec" class="stepper-btn" type="button" aria-label="-1°C">−1</button>
                <input id="input-temp" type="range" min="-35" max="5" step="1" value="${state.weather.tempC}" />
                <button id="btn-temp-inc" class="stepper-btn" type="button" aria-label="+1°C">+1</button>
              </div>
            </div>
            <div class="form-group" style="margin:0;">
              <label for="input-wind">${escapeHtml(t('windSpeed'))} <span id="wc-wind-val" class="mono">${state.weather.windKmh} km/h</span></label>
              <div class="stepper-control">
                <button id="btn-wind-dec" class="stepper-btn" type="button" aria-label="-1 km/h">−1</button>
                <input id="input-wind" type="range" min="0" max="90" step="1" value="${state.weather.windKmh}" />
                <button id="btn-wind-inc" class="stepper-btn" type="button" aria-label="+1 km/h">+1</button>
              </div>
            </div>
          </div>
          <div class="card" style="background:var(--bg);padding:12px;">
            <strong id="wc-risk-label">${escapeHtml(risk.label)}</strong>
            <p id="wc-risk-advice" class="muted" style="margin:4px 0 0;font-size:0.86rem;">${escapeHtml(risk.advice)}</p>
          </div>
        </div>

        <div>
          <h2 style="margin:0 0 10px;font-size:1.15rem;">${escapeHtml(t('firstAidTitle'))}</h2>
          <div class="grid-2">${guidesHtml}</div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-cl-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChecklistTab = btn.getAttribute('data-cl-tab');
      renderPrepView(container);
    });
  });

  container.querySelectorAll('[data-cl-item]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      const itemId = checkbox.getAttribute('data-cl-item');
      setState((prev) => {
        const group = prev.checklists[activeChecklistTab];
        return {
          checklists: {
            ...prev.checklists,
            [activeChecklistTab]: {
              ...group,
              items: group.items.map((it) =>
                it.id === itemId ? { ...it, checked: checkbox.checked } : it
              ),
            },
          },
        };
      });
    });
  });

  container.querySelector('#add-cl-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = container.querySelector('#new-cl-input');
    const text = input.value.trim();
    if (!text) return;
    setState((prev) => {
      const group = prev.checklists[activeChecklistTab];
      return {
        checklists: {
          ...prev.checklists,
          [activeChecklistTab]: {
            ...group,
            items: [...group.items, { id: 'custom-' + Date.now(), text, checked: false }],
          },
        },
      };
    });
    showToast(t('toastChecklistAdded'));
  });

  container.querySelector('#btn-sync-weather')?.addEventListener('click', async () => {
    const ok = await syncActiveWeather();
    if (ok) {
      const s = getState();
      showToast(
        t('toastWeatherSynced', {
          temp: formatTemp(s.weather.tempC, s.countryCode),
          wind: s.weather.windKmh,
        })
      );
    } else {
      showToast(t('toastWeatherOffline'));
    }
  });

  const tempInput = container.querySelector('#input-temp');
  const windInput = container.querySelector('#input-wind');
  const previewWindChill = () => {
    const tempC = Number(tempInput.value);
    const windKmh = Number(windInput.value);
    const nextWc = computeWindChill(tempC, windKmh);
    const nextRisk = windChillRisk(nextWc);
    const countryCode = getState().countryCode;
    container.querySelector('#wc-temp-val').textContent = formatTemp(tempC, countryCode);
    container.querySelector('#wc-wind-val').textContent = `${windKmh} km/h`;
    const badge = container.querySelector('#wc-badge');
    badge.className = `badge ${nextRisk.badge}`;
    badge.textContent = `${t('feelsLike')} ${formatTemp(nextWc, countryCode)}`;
    container.querySelector('#wc-risk-label').textContent = nextRisk.label;
    container.querySelector('#wc-risk-advice').textContent = nextRisk.advice;
  };
  const commitWindChill = () => {
    setState((prev) => ({
      weather: {
        ...prev.weather,
        tempC: Number(tempInput.value),
        windKmh: Number(windInput.value),
        isLive: false,
      },
    }));
  };
  tempInput?.addEventListener('input', previewWindChill);
  windInput?.addEventListener('input', previewWindChill);
  tempInput?.addEventListener('change', commitWindChill);
  windInput?.addEventListener('change', commitWindChill);

  const stepInput = (inputEl, delta, min, max) => {
    if (!inputEl) return;
    const next = Math.max(min, Math.min(max, Number(inputEl.value) + delta));
    inputEl.value = String(next);
    previewWindChill();
    commitWindChill();
  };
  container.querySelector('#btn-temp-dec')?.addEventListener('click', () => stepInput(tempInput, -1, -35, 5));
  container.querySelector('#btn-temp-inc')?.addEventListener('click', () => stepInput(tempInput, 1, -35, 5));
  container.querySelector('#btn-wind-dec')?.addEventListener('click', () => stepInput(windInput, -1, 0, 90));
  container.querySelector('#btn-wind-inc')?.addEventListener('click', () => stepInput(windInput, 1, 0, 90));

  container.querySelectorAll('[data-guide-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const guide = FIRST_AID_GUIDES.find((g) => g.id === btn.getAttribute('data-guide-id'));
      if (guide) openFirstAidModal(guide);
    });
  });

  // Gemini AI Key & Prompt handlers
  container.querySelector('#ai-key-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const key = container.querySelector('#ai-key-input').value.trim();
    setState({ geminiApiKey: key });
    showToast(t('aiKeySavedToast'));
  });

  container.querySelector('#ai-ask-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const s = getState();
    if (!s.geminiApiKey) {
      showToast(t('aiNeedKeyToast'));
      return;
    }
    const prompt = container.querySelector('#ai-prompt-input').value.trim();
    if (!prompt) return;
    const respBox = container.querySelector('#ai-response-box');
    respBox.style.display = 'block';
    respBox.textContent = t('aiThinking');

    const country = COUNTRIES[s.countryCode] || COUNTRIES.CA;
    const langObj = LANGUAGES[s.lang] || LANGUAGES['en-CA'];
    try {
      const answer = await askGemini({
        apiKey: s.geminiApiKey,
        prompt,
        context: {
          langName: langObj.label,
          countryName: loc(country.name),
          countryCode: country.code,
          city: s.customLocation?.city || country.mapProfile?.city || 'Local',
          tempC: s.weather.tempC,
          windKmh: s.weather.windKmh,
          incidentSummary: s.markers.filter((m) => m.status !== 'resolved').length,
        },
      });
      lastAiAnswer = answer;
      respBox.textContent = answer;
    } catch (err) {
      respBox.textContent = `Error: ${err.message}`;
    }
  });
}
